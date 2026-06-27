
        /**
         * app.js — DOM rendering, event wiring, orchestration
         */
        (() => {
            // ── DOM References ────────────────────
            const gridEl = document.getElementById('grid');
            const gridWrapper = document.getElementById('gridWrapper');
            const statusBar = document.getElementById('statusBar');
            const btnExport = document.getElementById('btnExport');
            const btnImport = document.getElementById('btnImport');
            const btnClear = document.getElementById('btnClear');
            const fileInput = document.getElementById('fileInput');
            const swatches = document.querySelectorAll('.swatch[data-tool]');

            const SIZE = Painter.getSize();
            let currentTool = 'black';
            let isDrawing = false;
            let cellElements = []; // 2D array of DOM elements [row][col]

            // ── Build Grid DOM ────────────────────
            function buildGrid() {
                gridEl.innerHTML = '';
                gridEl.style.gridTemplateColumns = `repeat(${SIZE}, var(--cell-size))`;
                gridEl.style.gridTemplateRows = `repeat(${SIZE}, var(--cell-size))`;
                cellElements = [];

                const fragment = document.createDocumentFragment();
                for (let r = 0; r < SIZE; r++) {
                    cellElements[r] = [];
                    for (let c = 0; c < SIZE; c++) {
                        const cell = document.createElement('div');
                        cell.className = 'cell';
                        cell.dataset.row = r;
                        cell.dataset.col = c;
                        cell.title = `(${c}, ${r})`;
                        fragment.appendChild(cell);
                        cellElements[r][c] = cell;
                    }
                }
                gridEl.appendChild(fragment);
            }

            // ── Sync a single cell's DOM class ────
            function syncCellDOM(row, col) {
                const cellEl = cellElements[row]?.[col];
                if (!cellEl) return;
                const value = Painter.getCell(row, col);
                cellEl.classList.remove('filled', 'gray');
                if (value === 1) cellEl.classList.add('filled');
                if (value === 2) cellEl.classList.add('gray');
            }

            // ── Sync entire grid DOM ──────────────
            function syncAllDOM() {
                for (let r = 0; r < SIZE; r++) {
                    for (let c = 0; c < SIZE; c++) {
                        syncCellDOM(r, c);
                    }
                }
            }

            // ── Apply tool to a cell ──────────────
            function applyTool(row, col) {
                const result = Painter.paintCell(row, col, currentTool);
                if (result !== null) {
                    syncCellDOM(row, col);
                }
            }

            // ── Get cell coordinates from event ────
            function getCellFromEvent(e) {
                // For touch events, use elementFromPoint
                const clientX = e.touches ? e.touches[0].clientX : e.clientX;
                const clientY = e.touches ? e.touches[0].clientY : e.clientY;
                const el = document.elementFromPoint(clientX, clientY);
                if (el && el.classList.contains('cell')) {
                    return {
                        row: parseInt(el.dataset.row, 10),
                        col: parseInt(el.dataset.col, 10),
                    };
                }
                return null;
            }

            // ── Event Handlers ────────────────────
            function handlePointerDown(e) {
                e.preventDefault();
                isDrawing = true;
                const coords = getCellFromEvent(e);
                if (coords) {
                    applyTool(coords.row, coords.col);
                }
                // Focus trap: prevent stray clicks
                gridEl.focus?.();
            }

            function handlePointerMove(e) {
                if (!isDrawing) return;
                e.preventDefault();
                const coords = getCellFromEvent(e);
                if (coords) {
                    applyTool(coords.row, coords.col);
                }
            }

            function handlePointerUp(e) {
                // Stop drawing regardless of where the pointer is
                isDrawing = false;
            }

            function handlePointerLeave(e) {
                // If the pointer leaves the grid wrapper, stop drawing
                if (isDrawing) {
                    // Check if the related target is still within the grid wrapper
                    if (!gridWrapper.contains(e.relatedTarget)) {
                        isDrawing = false;
                    }
                }
            }

            // ── Touch-specific: prevent scrolling on grid ──
            function handleTouchStart(e) {
                if (e.target.closest('.grid')) {
                    e.preventDefault();
                    handlePointerDown(e);
                }
            }
            function handleTouchMove(e) {
                if (isDrawing && e.target.closest('.grid-wrapper')) {
                    e.preventDefault();
                    handlePointerMove(e);
                }
            }
            function handleTouchEnd(e) {
                handlePointerUp(e);
            }

            // ── Tool Selection ────────────────────
            function setTool(tool) {
                currentTool = tool;
                // Update swatch active states
                swatches.forEach((sw) => {
                    const isActive = sw.dataset.tool === tool;
                    sw.classList.toggle('active', isActive);
                });
                // Update status
                const toolNames = { black: 'Dark (#)', gray: 'Gray (.)', white: 'Erase', invert: 'Invert' };
                setStatus(`Tool: ${toolNames[tool] || tool} — Draw on the grid`, false);
            }

            // ── Status Bar ────────────────────────
            let statusTimeout;
            function setStatus(msg, flash = true) {
                statusBar.textContent = msg;
                if (flash) {
                    statusBar.classList.add('flash');
                    clearTimeout(statusTimeout);
                    statusTimeout = setTimeout(() => {
                        statusBar.classList.remove('flash');
                    }, 1800);
                } else {
                    statusBar.classList.remove('flash');
                }
            }

            // ── Export ────────────────────────────
            function handleExport() {
                const gridState = Painter.getGridState();
                const ascii = Exporter.downloadAscii(gridState, 'art.txt');
                const darkCount = ascii.split('#').length - 1;
                const grayCount = (ascii.split('.').length - 1);
                setStatus(`✓ Exported art.txt — ${darkCount} dark, ${grayCount} gray pixels`);
            }

            // ── Import ────────────────────────────
            function handleImportClick() {
                fileInput.click();
            }
            async function handleFileSelected(e) {
                const file = e.target.files[0];
                if (!file) return;
                try {
                    const text = await Exporter.readFileAsText(file);
                    const newGrid = Exporter.asciiToGrid(text);
                    // Apply new grid state
                    const gridState = Painter.getGridState();
                    for (let r = 0; r < SIZE; r++) {
                        for (let c = 0; c < SIZE; c++) {
                            gridState[r][c] = newGrid[r]?.[c] ?? 0;
                        }
                    }
                    syncAllDOM();
                    const darkCount = text.split('#').length - 1;
                    const grayCount = (text.split('.').length - 1);
                    setStatus(`✓ Imported — ${darkCount} dark, ${grayCount} gray pixels reconstructed`);
                } catch (err) {
                    setStatus(`✕ Import failed: ${err.message}`);
                    console.error(err);
                }
                // Reset file input so the same file can be re-imported
                fileInput.value = '';
            }

            // ── Clear ─────────────────────────────
            function handleClear() {
                if (confirm('Clear the entire canvas? This cannot be undone.')) {
                    Painter.clearAll();
                    syncAllDOM();
                    setStatus('✕ Canvas cleared');
                }
            }

            // ── Keyboard Shortcuts ────────────────
            function handleKeyboard(e) {
                // Tool shortcuts: 1=Dark, 2=Gray, 3=Erase, 4=Invert
                if (e.key === '1') { e.preventDefault();
                    setTool('black'); }
                if (e.key === '2') { e.preventDefault();
                    setTool('gray'); }
                if (e.key === '3') { e.preventDefault();
                    setTool('white'); }
                if (e.key === '4') { e.preventDefault();
                    setTool('invert'); }
                // Ctrl+E / Cmd+E = Export
                if ((e.ctrlKey || e.metaKey) && e.key === 'e') {
                    e.preventDefault();
                    handleExport();
                }
                // Ctrl+I / Cmd+I = Import
                if ((e.ctrlKey || e.metaKey) && e.key === 'i') {
                    e.preventDefault();
                    handleImportClick();
                }
                // Delete or Backspace with Ctrl = Clear
                if ((e.ctrlKey || e.metaKey) && (e.key === 'Delete' || e.key === 'Backspace')) {
                    e.preventDefault();
                    handleClear();
                }
            }

            // ── Wire Everything ────────────────────
            function init() {
                buildGrid();
                syncAllDOM();
                setTool('black');

                // Mouse events on the grid wrapper
                gridWrapper.addEventListener('mousedown', handlePointerDown);
                gridWrapper.addEventListener('mousemove', handlePointerMove);
                document.addEventListener('mouseup', handlePointerUp);
                gridWrapper.addEventListener('mouseleave', handlePointerLeave);

                // Touch events
                gridWrapper.addEventListener('touchstart', handleTouchStart, { passive: false });
                gridWrapper.addEventListener('touchmove', handleTouchMove, { passive: false });
                document.addEventListener('touchend', handleTouchEnd);
                document.addEventListener('touchcancel', handleTouchEnd);

                // Tool swatches
                swatches.forEach((swatch) => {
                    swatch.addEventListener('click', () => {
                        setTool(swatch.dataset.tool);
                    });
                });

                // Buttons
                btnExport.addEventListener('click', handleExport);
                btnImport.addEventListener('click', handleImportClick);
                btnClear.addEventListener('click', handleClear);
                fileInput.addEventListener('change', handleFileSelected);

                // Keyboard
                document.addEventListener('keydown', handleKeyboard);

                // Initial status
                setStatus('Ready — Select a tool & draw. Keys: 1-4 for tools, Ctrl+E export, Ctrl+I import', false);

                console.log('%c🖌 Pixel Painter ready %c— 32×32 ASCII canvas',
                    'font-weight:bold;', '');
                console.log('  Tools: Dark(#) | Gray(.) | Erase | Invert');
                console.log('  Shortcuts: 1-4 switch tools | Ctrl+E export | Ctrl+I import | Ctrl+Del clear');
            }

            // ── Start ─────────────────────────────
            init();
        })();