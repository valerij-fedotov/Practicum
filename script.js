document.addEventListener('DOMContentLoaded', () => {
	let allLabelsNode = document.querySelectorAll('label');
	let allColorsNode = document.querySelectorAll('.palette__item');
	let allHexNode = document.querySelectorAll('.palette__hex-input')
	let allCopyBtnNode = document.querySelectorAll('.palette__color-copy-btn');
	let allItemWrappersNode = document.querySelectorAll('.palette__item-wrapper')

	let allPaletteResultsNode = document.querySelectorAll('.palette__result');
	let createPaletteBtn = document.querySelector('.palette__add-item-btn')
	let paletteWrapper = document.querySelector('.palette__wrapper');

	let allLabels = Array.from(allLabelsNode).map(label => label.textContent);
	let allColors = Array.from(allColorsNode).map(color => color.value);
	let allHex = Array.from(allHexNode).map(hex => hex.value);
	let allPaletteResults = Array.from(allPaletteResultsNode);
	let allItemWrappers = Array.from(allItemWrappersNode);
	console.log(allItemWrappers);

	let palettes = [];

	function createToast(x, y, elem, bgColor, txtColor, text) {
		let toast = document.createElement('span');
		elem.append(toast);
		toast.style.position = 'absolute';
		toast.style.left = x + 'px';
		toast.style.top = y + 'px';
		toast.style.backgroundColor = bgColor;
		toast.style.color = txtColor;
		toast.style.padding = '10px 15px'
		toast.innerHTML = text;

		setTimeout(() => {
			toast.remove();
		}, 1500)
	}

	function linerization(x) {
		if (x <= 0.03928) {
			return x / 12.92
		} else {
			return Math.pow(((x + 0.055) / 1.055), 2.4)
		}
	}

	function brightness(hex) {
		let r = parseInt(hex.slice(1, 3), 16) / 255;
		let g = parseInt(hex.slice(3, 5), 16) / 255;
		let b = parseInt(hex.slice(5, 7), 16) / 255;

		let rL = linerization(r);
		let gL = linerization(g);
		let bL = linerization(b);

		return 0.2126 * rL + 0.7152 * gL + 0.0722 * bL
	}

	function fillWcagResults(elem, result) {
		elem.innerHTML = (result[0]);
		elem.classList.remove('AAA', 'FAIL', 'AA');
		elem.classList.add(result[1]);
	}

	function calculateContrast(hex1, hex2) {
		let L1 = Math.max(brightness(hex1), brightness(hex2));
		let L2 = Math.min(brightness(hex1), brightness(hex2));

		let contrast = (L1 + 0.05) / (L2 + 0.05)
		if (contrast >= 7) {
			return ['WCAG 2.1 - AAA', 'AAA']
		} else if (contrast >= 4.5) {
			return ['WCAG 2.1 - AA', 'AA']
		} else {
			return ['WCAG 2.1 - Fail', 'FAIL']
		}
	}

	// !!!!!!!!!!!!!!!!!!!!!LOCALSTORAGE!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!
	const STORAGE_KEY = 'saved_palettes';

	function loadSavedPalettesFromStorage() {
		const saved = localStorage.getItem(STORAGE_KEY);
		if (!saved) return [];
		try {
			return JSON.parse(saved);
		} catch (e) {
			console.error('Ошибка парсинга сохранённых палитр', e);
			return [];
		}
	}

	function savePalettesToStorage(palettesArray) {
		const limited = palettesArray.slice(-10);
		localStorage.setItem(STORAGE_KEY, JSON.stringify(limited));
	}

	function updatePalettesFromDOM() {
		const wrappers = document.querySelectorAll('.palette__item-wrapper');
		palettes = [];
		wrappers.forEach(wrapper => {
			if (!wrapper.classList || !wrapper.classList.contains('palette__item-wrapper')) return;
			const colorInputs = wrapper.querySelectorAll('.palette__item');
			if (colorInputs.length >= 2) {
				palettes.push({
					id: wrapper.id,
					bgColor: colorInputs[0].value,
					txtColor: colorInputs[1].value
				});
			}
		});
		console.log('Palettes updated:', palettes);
	}

	function populateSelectWithSavedPalettes() {
		const select = document.querySelector('.palette__tool-load-save');
		if (!select) return;
		const savedPalettes = loadSavedPalettesFromStorage();
		select.innerHTML = '';
		if (savedPalettes.length === 0) {
			const option = document.createElement('option');
			option.textContent = 'Нет сохранённых палитр';
			option.disabled = true;
			select.appendChild(option);
			return;
		}
		savedPalettes.forEach((palette, idx) => {
			const option = document.createElement('option');
			option.value = idx;
			const first = palette[0] || {};
			const preview = `${first.bgColor || '?'} / ${first.txtColor || '?'}`;
			option.textContent = `Палитра ${idx + 1} (${preview}${palette.length > 1 ? '…' : ''})`;
			select.appendChild(option);
		});
	}

	function saveCurrentPalette() {
		updatePalettesFromDOM();
		if (palettes.length === 0) {
			createToast(0, 0, document.body, '#333', '#fff', 'Нет палитр для сохранения');
			return;
		}

		let savedPalettes = loadSavedPalettesFromStorage();
		const newPalette = palettes.map(p => ({ bgColor: p.bgColor, txtColor: p.txtColor }));
		savedPalettes.push(newPalette);
		savePalettesToStorage(savedPalettes);
		populateSelectWithSavedPalettes();
		createToast(0, 0, document.body, '#4caf50', '#fff', 'Палитра сохранена!');
	}

	function createPaletteBlockWithColors(container, referenceElement, bgColor, textColor) {
		const uniqueId = Date.now() + '-' + Math.random().toString(36).substr(2, 8);

		const wrapper = document.createElement('div');
		wrapper.className = 'palette__item-wrapper';
		wrapper.id = `palette_${uniqueId}`;

		const colorGroup = document.createElement('div');
		colorGroup.className = 'palette__color-group';

		const bgRow = document.createElement('div');
		bgRow.className = 'palette__color-row';
		const bgLabel = document.createElement('label');
		bgLabel.textContent = 'Цвет Фона :';
		const bgInput = document.createElement('input');
		bgInput.type = 'color';
		bgInput.className = 'palette__item';
		bgInput.value = bgColor;
		bgInput.id = `color_bg_${uniqueId}`;
		bgRow.appendChild(bgLabel);
		bgRow.appendChild(bgInput);

		const bgHexRow = document.createElement('div');
		bgHexRow.className = 'palette__color-row';
		const bgHexInput = document.createElement('input');
		bgHexInput.type = 'text';
		bgHexInput.className = 'palette__hex-input';
		bgHexInput.id = `hex_bg_${uniqueId}`;
		bgHexInput.value = bgColor;
		bgHexInput.title = 'Кликните чтобы скопировать HEX';
		const bgCopyBtn = document.createElement('button');
		bgCopyBtn.className = 'palette__color-copy-btn';
		bgCopyBtn.id = `copy_bg_${uniqueId}`;
		bgHexRow.appendChild(bgHexInput);
		bgHexRow.appendChild(bgCopyBtn);

		const textRow = document.createElement('div');
		textRow.className = 'palette__color-row';
		const textLabel = document.createElement('label');
		textLabel.textContent = 'Цвет Текста :';
		const textInput = document.createElement('input');
		textInput.type = 'color';
		textInput.className = 'palette__item';
		textInput.value = textColor;
		textInput.id = `color_text_${uniqueId}`;
		textRow.appendChild(textLabel);
		textRow.appendChild(textInput);

		const textHexRow = document.createElement('div');
		textHexRow.className = 'palette__color-row';
		const textHexInput = document.createElement('input');
		textHexInput.type = 'text';
		textHexInput.className = 'palette__hex-input';
		textHexInput.id = `hex_text_${uniqueId}`;
		textHexInput.value = textColor;
		textHexInput.title = 'Кликните чтобы скопировать HEX';
		const textCopyBtn = document.createElement('button');
		textCopyBtn.className = 'palette__color-copy-btn';
		textCopyBtn.id = `copy_text_${uniqueId}`;
		textHexRow.appendChild(textHexInput);
		textHexRow.appendChild(textCopyBtn);

		colorGroup.appendChild(bgRow);
		colorGroup.appendChild(bgHexRow);
		colorGroup.appendChild(textRow);
		colorGroup.appendChild(textHexRow);

		const resultSpan = document.createElement('span');
		resultSpan.className = 'palette__result';
		wrapper.appendChild(colorGroup);
		wrapper.appendChild(resultSpan);

		container.insertBefore(wrapper, referenceElement);

		const updateWcag = () => {
			const wcag = calculateContrast(bgInput.value, textInput.value);
			fillWcagResults(resultSpan, wcag);
			updatePalettesFromDOM();
		};

		bgInput.addEventListener('input', () => {
			bgHexInput.value = bgInput.value;
			updateWcag();
		});
		textInput.addEventListener('input', () => {
			textHexInput.value = textInput.value;
			updateWcag();
		});
		bgHexInput.addEventListener('input', () => {
			bgInput.value = bgHexInput.value;
			updateWcag();
		});
		textHexInput.addEventListener('input', () => {
			textInput.value = textHexInput.value;
			updateWcag();
		});

		bgCopyBtn.addEventListener('click', (e) => {
			navigator.clipboard.writeText(bgInput.value);
			createToast(e.pageX, e.pageY, wrapper, textInput.value, bgInput.value, 'Скопировано!');
		});
		textCopyBtn.addEventListener('click', (e) => {
			navigator.clipboard.writeText(textInput.value);
			createToast(e.pageX, e.pageY, wrapper, bgInput.value, textInput.value, 'Скопировано!');
		});

		updateWcag();
		return wrapper;
	}

	function applyPaletteToDOM(paletteData) {
		const wrapperContainer = document.querySelector('.palette__wrapper');
		const addButton = document.querySelector('.palette__add-item-btn');
		if (!wrapperContainer || !addButton) return;

		const existingWrappers = document.querySelectorAll('.palette__item-wrapper');
		existingWrappers.forEach(wrapper => wrapper.remove());

		paletteData.forEach((palette) => {
			createPaletteBlockWithColors(wrapperContainer, addButton, palette.bgColor, palette.txtColor);
		});

		allLabelsNode = document.querySelectorAll('label');
		allColorsNode = document.querySelectorAll('.palette__item');
		allHexNode = document.querySelectorAll('.palette__hex-input');
		allCopyBtnNode = document.querySelectorAll('.palette__color-copy-btn');
		allPaletteResultsNode = document.querySelectorAll('.palette__result');
		allItemWrappersNode = document.querySelectorAll('.palette__item-wrapper');
		updatePalettesFromDOM();
	}

	function loadSelectedPalette() {
		const select = document.querySelector('.palette__tool-load-save');
		const selectedIndex = parseInt(select.value, 10);
		const savedPalettes = loadSavedPalettesFromStorage();
		if (selectedIndex >= 0 && selectedIndex < savedPalettes.length) {
			const paletteData = savedPalettes[selectedIndex];
			applyPaletteToDOM(paletteData);
		}
	}

	function exportToCSS() {
		updatePalettesFromDOM();
		if (palettes.length === 0) {
			createToast(0, 0, document.body, '#f44336', '#fff', 'Нет палитр для экспорта');
			return;
		}

		let cssVariables = ':root {\n';
		palettes.forEach((palette, idx) => {
			const suffix = idx + 1;
			cssVariables += `  --palette-${suffix}-bg: ${palette.bgColor};\n`;
			cssVariables += `  --palette-${suffix}-text: ${palette.txtColor};\n`;
		});
		cssVariables += '}\n';

		cssVariables += '\n/* Пример использования классов */\n';
		palettes.forEach((palette, idx) => {
			const suffix = idx + 1;
			cssVariables += `.palette-${suffix} { background: ${palette.bgColor}; color: ${palette.txtColor}; }\n`;
		});

		navigator.clipboard.writeText(cssVariables).then(() => {
			createToast(0, 0, document.body, '#2196f3', '#fff', 'CSS скопирован в буфер!');
		}).catch(() => {
			createToast(0, 0, document.body, '#f44336', '#fff', 'Ошибка копирования');
		});
		console.log(cssVariables);
	}

	function initPalettePair() {
		palettes = [];

		allItemWrappers.forEach((wrapper) => {
			const wrapperId = wrapper.id;

			const colorInputs = wrapper.querySelectorAll('.palette__item');
			if (colorInputs.length >= 2) {
				const bgColor = colorInputs[0].value;
				const txtColor = colorInputs[1].value;
				palettes.push({
					id: wrapperId,
					bgColor: bgColor,
					txtColor: txtColor
				});
			}
		});
	}
	initPalettePair();

	// Первоначальный расчёт WCAG для существующих блоков
	for (let i = 0; i < allPaletteResults.length; i++) {
		const bgColor = allColorsNode[i * 2]?.value;
		const textColor = allColorsNode[i * 2 + 1]?.value;
		if (bgColor && textColor) {
			const wcag = calculateContrast(bgColor, textColor);
			fillWcagResults(allPaletteResults[i], wcag);
		}
	}

	allColorsNode.forEach((color) => {
		color.addEventListener('input', () => {
			let hex = Array.from(allHexNode).find(hex => hex.id === 'hex' + color.id);
			hex.value = color.value;
			let color2;
			if (+color.id % 2 === 0) {
				color2 = Array.from(allColorsNode).find(i => +i.id === +color.id - 1);
				let wcag = calculateContrast(color.value, color2.value);
				fillWcagResults(allPaletteResults[+color.id / 2 - 1], wcag);
			} else {
				color2 = Array.from(allColorsNode).find(i => +i.id === +color.id + 1);
				let wcag = calculateContrast(color.value, color2.value);
				fillWcagResults(allPaletteResults[(+color.id - 1) / 2], wcag);
			}
			updatePalettesFromDOM();
		})
	})

	allHexNode.forEach((hex) => {
		hex.addEventListener('input', () => {
			let color1 = Array.from(allColorsNode).find(color => color.id === hex.id.replace('hex', ''));
			color1.value = hex.value;
			let color2;
			if (+color1.id % 2 === 0) {
				color2 = Array.from(allColorsNode).find(color => +color.id === +color1.id - 1);
				let wcag = calculateContrast(color1.value, color2.value);
				fillWcagResults(allPaletteResults[+color1.id / 2 - 1], wcag);
			} else {
				color2 = Array.from(allColorsNode).find(color => +color.id === +color1.id + 1);
				let wcag = calculateContrast(color1.value, color2.value);
				fillWcagResults(allPaletteResults[(+color1.id - 1) / 2], wcag);
			}
			updatePalettesFromDOM();
		})
	})

	allCopyBtnNode.forEach((btn) => {
		btn.addEventListener('click', (e) => {
			const color1 = Array.from(allColorsNode).find(color => color.id === btn.id.replace('copy', ''));
			navigator.clipboard.writeText(color1.value);
			const wrapper = btn.parentElement.parentElement.parentElement;
			if (+color1.id % 2 === 0) {
				const color2 = Array.from(allColorsNode).find(color => +color.id === +color1.id - 1);
				createToast(e.pageX, e.pageY, wrapper, color2.value, color1.value, 'Скопировано!');
			} else {
				const color2 = Array.from(allColorsNode).find(color => +color.id === +color1.id + 1);
				createToast(e.pageX, e.pageY, wrapper, color2.value, color1.value, 'Скопировано!');
			}
			updatePalettesFromDOM();
		})
	})

	function getRandomHexColor() {
		const letters = '0123456789ABCDEF';
		let color = '#';
		for (let i = 0; i < 6; i++) {
			color += letters[Math.floor(Math.random() * 16)];
		}
		return color;
	}

	function createPaletteBlock(container, referenceElement) {
		const bgColor = getRandomHexColor();
		const textColor = getRandomHexColor();
		const uniqueId = Date.now() + '-' + Math.random().toString(36).substr(2, 8);

		const wrapper = document.createElement('div');
		wrapper.className = 'palette__item-wrapper';
		wrapper.id = `palette_${uniqueId}`;

		const colorGroup = document.createElement('div');
		colorGroup.className = 'palette__color-group';

		const bgRow = document.createElement('div');
		bgRow.className = 'palette__color-row';
		const bgLabel = document.createElement('label');
		bgLabel.textContent = 'Цвет Фона :';
		const bgInput = document.createElement('input');
		bgInput.type = 'color';
		bgInput.className = 'palette__item';
		bgInput.value = bgColor;
		bgInput.id = `color_bg_${uniqueId}`;
		bgRow.appendChild(bgLabel);
		bgRow.appendChild(bgInput);

		const bgHexRow = document.createElement('div');
		bgHexRow.className = 'palette__color-row';
		const bgHexInput = document.createElement('input');
		bgHexInput.type = 'text';
		bgHexInput.className = 'palette__hex-input';
		bgHexInput.id = `hex_bg_${uniqueId}`;
		bgHexInput.value = bgColor;
		bgHexInput.title = 'Кликните чтобы скопировать HEX';
		const bgCopyBtn = document.createElement('button');
		bgCopyBtn.className = 'palette__color-copy-btn';
		bgCopyBtn.id = `copy_bg_${uniqueId}`;
		bgHexRow.appendChild(bgHexInput);
		bgHexRow.appendChild(bgCopyBtn);

		const textRow = document.createElement('div');
		textRow.className = 'palette__color-row';
		const textLabel = document.createElement('label');
		textLabel.textContent = 'Цвет Текста :';
		const textInput = document.createElement('input');
		textInput.type = 'color';
		textInput.className = 'palette__item';
		textInput.value = textColor;
		textInput.id = `color_text_${uniqueId}`;
		textRow.appendChild(textLabel);
		textRow.appendChild(textInput);

		const textHexRow = document.createElement('div');
		textHexRow.className = 'palette__color-row';
		const textHexInput = document.createElement('input');
		textHexInput.type = 'text';
		textHexInput.className = 'palette__hex-input';
		textHexInput.id = `hex_text_${uniqueId}`;
		textHexInput.value = textColor;
		textHexInput.title = 'Кликните чтобы скопировать HEX';
		const textCopyBtn = document.createElement('button');
		textCopyBtn.className = 'palette__color-copy-btn';
		textCopyBtn.id = `copy_text_${uniqueId}`;
		textHexRow.appendChild(textHexInput);
		textHexRow.appendChild(textCopyBtn);

		colorGroup.appendChild(bgRow);
		colorGroup.appendChild(bgHexRow);
		colorGroup.appendChild(textRow);
		colorGroup.appendChild(textHexRow);

		const resultSpan = document.createElement('span');
		resultSpan.className = 'palette__result';

		wrapper.appendChild(colorGroup);
		wrapper.appendChild(resultSpan);

		container.insertBefore(wrapper, referenceElement);

		const updateWcag = () => {
			const wcag = calculateContrast(bgInput.value, textInput.value);
			fillWcagResults(resultSpan, wcag);
		};

		bgInput.addEventListener('input', () => {
			bgHexInput.value = bgInput.value;
			updateWcag();
			updatePalettesFromDOM();
		});
		textInput.addEventListener('input', () => {
			textHexInput.value = textInput.value;
			updateWcag();
			updatePalettesFromDOM();
		});
		bgHexInput.addEventListener('input', () => {
			bgInput.value = bgHexInput.value;
			updateWcag();
			updatePalettesFromDOM();
		});
		textHexInput.addEventListener('input', () => {
			textInput.value = textHexInput.value;
			updateWcag();
			updatePalettesFromDOM();
		});

		bgCopyBtn.addEventListener('click', (e) => {
			navigator.clipboard.writeText(bgInput.value);
			createToast(e.pageX, e.pageY, wrapper, textInput.value, bgInput.value, 'Скопировано!');
		});
		textCopyBtn.addEventListener('click', (e) => {
			navigator.clipboard.writeText(textInput.value);
			createToast(e.pageX, e.pageY, wrapper, bgInput.value, textInput.value, 'Скопировано!');
		});

		updateWcag();

		allLabelsNode = document.querySelectorAll('label');
		allColorsNode = document.querySelectorAll('.palette__item');
		allHexNode = document.querySelectorAll('.palette__hex-input');
		allCopyBtnNode = document.querySelectorAll('.palette__color-copy-btn');
		allPaletteResultsNode = document.querySelectorAll('.palette__result');
		allItemWrappersNode = document.querySelectorAll('.palette__item-wrapper');

		updatePalettesFromDOM();
		return wrapper;
	}

	createPaletteBtn.addEventListener('click', () => {
		createPaletteBlock(paletteWrapper, createPaletteBtn);
		updatePalettesFromDOM();
	})

	function initToolbar() {
		const saveBtn = document.querySelector('.palette__tool-save');
		const exportBtn = document.querySelector('.palette__tool-export');
		const select = document.querySelector('.palette__tool-load-save');

		if (saveBtn) saveBtn.addEventListener('click', saveCurrentPalette);
		if (exportBtn) exportBtn.addEventListener('click', exportToCSS);
		if (select) select.addEventListener('change', loadSelectedPalette);

		populateSelectWithSavedPalettes();
	}

	initToolbar();
})