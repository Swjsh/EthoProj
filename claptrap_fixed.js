// ═══════════════════════════════════════════════════════════
// CLAPTRAP V2.4 (RALPH LOOP - KEYBOARD WARRIOR)
// "PRESSING KEYS, NOT CLICKING GHOSTS"
// ═══════════════════════════════════════════════════════════
(function () {
    'use strict';

    const INSTANCE_ID = Date.now();
    window.__AC_GLOBAL_SIGNAL = INSTANCE_ID;

    // Cleanup previous instances
    ['claptrap-ui', 'ac-styles'].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.remove();
    });

    const CONFIG = {
        // Match patterns for Claude prompts - looking for the full prompt context
        PROMPT_PATTERNS: [
            /Allow this bash command\?/i,
            /Allow reading from/i,
            /Allow writing to/i,
            /Allow bash command/i,
            /Allow access/i
        ],
        EXCLUDE_SELECTORS: ['.menubar', '.titlebar', '#claptrap-ui', '.monaco-menu-container'],
        SCAN_SPEED: 300,
        COOLDOWN: 3000, // Cooldown after successful action
        THEME: {
            active: '#22c55e',
            paused: '#ef4444',
            ghost: '#8b5cf6',
            bg: 'rgba(15, 23, 42, 0.95)',
            term: 'rgba(2, 6, 23, 0.98)'
        },
        LOGOS: {
            claude: '🤖',
            antigravity: '🚀',
            unknown: '⚡'
        }
    };

    const state = {
        paused: false,
        ghost: false,
        totalClicks: 0,
        lastActionTime: 0,
        lastPromptText: null
    };

    // ==================== UTILS ====================

    function getParent(el) {
        return el.parentNode || el.host;
    }

    function isExcluded(el) {
        let current = el;
        while (current && current !== document.body) {
            if (current.matches && CONFIG.EXCLUDE_SELECTORS.some(sel => current.matches(sel))) return true;
            if (current.dataset && current.dataset.claptrapIgnore === 'true') return true;
            current = getParent(current);
        }
        return false;
    }

    const make = (tag, styles = {}, text = '', id = '') => {
        const el = document.createElement(tag);
        el.setAttribute('data-claptrap-ignore', 'true');
        if (id) el.id = id;
        Object.assign(el.style, styles);
        if (text) el.textContent = text;
        return el;
    };

    // ==================== STYLES ====================
    const style = document.createElement('style');
    style.id = 'ac-styles';
    style.textContent = `
        #claptrap-ui * { box-sizing: border-box; margin: 0; padding: 0; font-family: 'Inter', sans-serif; }
        @keyframes pulseLed { 0%, 100% { opacity: 0.6; } 50% { opacity: 1; } }
        @keyframes ghostPulse { 0%, 100% { opacity: 0.3; } 50% { opacity: 0.6; } }
        .log-entry { animation: slideIn 0.3s ease-out; border-left: 2px solid #22c55e; padding-left: 10px; margin-bottom: 10px; }
        @keyframes slideIn { from { opacity: 0; transform: translateX(5px); } to { opacity: 1; transform: translateX(0); } }
        .claptrap-ghost { opacity: 0.35 !important; animation: ghostPulse 3s infinite !important; }
        .claptrap-ghost:hover { opacity: 1 !important; animation: none !important; }
    `;
    document.head.appendChild(style);

    const ui = make('div', {
        position: 'fixed', top: '80px', right: '40px', width: '300px',
        background: CONFIG.THEME.bg, color: '#f8fafc', borderRadius: '12px',
        boxShadow: '0 10px 30px rgba(0,0,0,0.5)', zIndex: '2147483647',
        overflow: 'hidden', display: 'flex', flexDirection: 'column',
        backdropFilter: 'blur(10px)', border: '1px solid rgba(255,255,255,0.1)'
    }, '', 'claptrap-ui');

    const header = make('div', {
        padding: '10px 15px', background: 'rgba(255,255,255,0.05)',
        cursor: 'move', display: 'flex', justifyContent: 'space-between', alignItems: 'center'
    });

    const led = make('div', { width: '8px', height: '8px', borderRadius: '50%', background: CONFIG.THEME.active, animation: 'pulseLed 2s infinite' });
    const title = make('span', { fontSize: '10px', fontWeight: '800', letterSpacing: '1px' }, 'CLAPTRAP V2.4');
    const closeBtn = make('span', { cursor: 'pointer', opacity: '0.5' }, '✕');
    closeBtn.onclick = () => { window.__AC_GLOBAL_SIGNAL = 0; ui.remove(); style.remove(); };

    header.appendChild(led);
    header.appendChild(title);
    header.appendChild(closeBtn);
    ui.appendChild(header);

    const main = make('div', { padding: '15px', textAlign: 'center' });
    const counter = make('div', { fontSize: '48px', fontWeight: '900', color: '#22c55e' }, '0');

    // Button container
    const btnContainer = make('div', { display: 'flex', gap: '8px', marginTop: '10px' });

    // Status button
    const statusBtn = make('button', {
        flex: '1', padding: '8px', borderRadius: '6px',
        border: '1px solid rgba(34, 197, 94, 0.3)', background: 'rgba(34, 197, 94, 0.1)',
        color: '#22c55e', fontSize: '11px', fontWeight: '700', cursor: 'pointer'
    }, 'OBSERVER ACTIVE');

    // Ghost button
    const ghostBtn = make('button', {
        padding: '8px 12px', borderRadius: '6px',
        border: '1px solid rgba(139, 92, 246, 0.3)', background: 'rgba(139, 92, 246, 0.1)',
        color: '#8b5cf6', fontSize: '11px', fontWeight: '700', cursor: 'pointer'
    }, '👻');

    statusBtn.onclick = () => {
        state.paused = !state.paused;
        statusBtn.textContent = state.paused ? 'PAUSED' : 'OBSERVER ACTIVE';
        statusBtn.style.color = state.paused ? '#ef4444' : '#22c55e';
        statusBtn.style.borderColor = state.paused ? 'rgba(239, 68, 68, 0.3)' : 'rgba(34, 197, 94, 0.3)';
        statusBtn.style.background = state.paused ? 'rgba(239, 68, 68, 0.1)' : 'rgba(34, 197, 94, 0.1)';
        led.style.background = state.paused ? CONFIG.THEME.paused : (state.ghost ? CONFIG.THEME.ghost : CONFIG.THEME.active);
        log(state.paused ? 'Observer PAUSED' : 'Observer RESUMED', state.paused ? '#ef4444' : '#22c55e');
    };

    ghostBtn.onclick = () => {
        state.ghost = !state.ghost;
        ui.classList.toggle('claptrap-ghost', state.ghost);
        ghostBtn.style.background = state.ghost ? 'rgba(139, 92, 246, 0.3)' : 'rgba(139, 92, 246, 0.1)';
        led.style.background = state.ghost ? CONFIG.THEME.ghost : (state.paused ? CONFIG.THEME.paused : CONFIG.THEME.active);
        log(state.ghost ? 'Ghost Mode ENGAGED' : 'Ghost Mode OFF', '#8b5cf6');
    };

    btnContainer.appendChild(statusBtn);
    btnContainer.appendChild(ghostBtn);
    main.appendChild(counter);
    main.appendChild(btnContainer);
    ui.appendChild(main);

    const term = make('div', {
        height: '180px', overflowY: 'auto', background: CONFIG.THEME.term,
        padding: '12px', fontSize: '11px', color: '#94a3b8', borderTop: '1px solid rgba(255,255,255,0.05)'
    });
    ui.appendChild(term);
    document.body.appendChild(ui);

    // ==================== LOGIC ====================

    function log(msg, color = '#94a3b8', logo = '') {
        const div = make('div', { marginBottom: '8px', display: 'flex', gap: '6px', alignItems: 'flex-start', lineHeight: '1.3' });
        const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });

        const timeSpan = make('span', { color: '#475569', whiteSpace: 'nowrap', fontSize: '10px' }, `[${time}]`);

        let content = msg.replace(/<[^>]*>?/gm, '');
        if (logo) {
            content = logo + ' ' + content;
        }
        const textSpan = make('span', { color: color, fontWeight: logo ? '600' : '400' }, content);

        div.appendChild(timeSpan);
        div.appendChild(textSpan);

        term.insertBefore(div, term.firstChild);
        if (term.children.length > 50) term.lastChild.remove();
    }

    // Send keyboard "1" to accept Claude prompts
    async function sendKeyboardAccept() {
        console.log('[ClapTrap] Attempting to accept prompt...');

        // Method 0: Find and click the "1 Yes" option directly (Claude-specific)
        // Claude renders options as clickable elements with specific structure
        const allText = document.body.innerText;
        if (allText.includes('1 Yes') || allText.includes('1  Yes')) {
            console.log('[ClapTrap] Claude permission prompt detected, searching for option...');

            // Find all elements and look for the one containing just "1 Yes"
            const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_ELEMENT, null, false);
            let node;
            while (node = walk.nextNode()) {
                const text = node.textContent?.trim();
                // Look for element where the text starts with "1" followed by "Yes"
                if (text && (text === '1 Yes' || text === '1  Yes' || text.match(/^1\s+Yes$/))) {
                    // Don't click if it's a container with more text
                    if (node.childNodes.length <= 3) {
                        console.log('[ClapTrap] Found exact "1 Yes" element, clicking:', node.tagName);
                        node.click();
                        // Also try focusing and pressing enter
                        node.focus?.();
                        return true;
                    }
                }
            }

            // Alternative: find by background color (selected options often have different bg)
            const options = document.querySelectorAll('[style*="background"], [class*="option"], [class*="select"], [class*="choice"]');
            for (const opt of options) {
                if (opt.textContent?.includes('1 Yes') || opt.textContent?.includes('1  Yes')) {
                    console.log('[ClapTrap] Found styled option element');
                    opt.click();
                    return true;
                }
            }
        }

        // Method 0.5: Try require('child_process') for Node integration in Electron
        try {
            if (typeof require !== 'undefined') {
                const { exec } = require('child_process');
                if (exec) {
                    // Send keystroke via PowerShell to active window
                    exec('powershell -Command "Add-Type -AssemblyName System.Windows.Forms; [System.Windows.Forms.SendKeys]::SendWait(\'1\')"', (err) => {
                        if (!err) console.log('[ClapTrap] Sent via Node child_process');
                    });
                    return true;
                }
            }
        } catch (e) {
            console.log('[ClapTrap] Node require not available');
        }

        // Method 1: Try using the exposed API (IPC to main process)
        if (window.api && typeof window.api.sendKeyboardInput === 'function') {
            try {
                const result = await window.api.sendKeyboardInput('1');
                if (result) {
                    console.log('[ClapTrap] Sent via IPC successfully');
                    return true;
                }
            } catch (err) {
                console.log('[ClapTrap] IPC method failed:', err);
            }
        }

        // Method 2: Try xterm.js terminal approach
        const xtermCore = document.querySelector('.xterm-helper-textarea');
        if (xtermCore) {
            console.log('[ClapTrap] Found xterm textarea, focusing and typing...');
            xtermCore.focus();
            xtermCore.value = '1';
            xtermCore.dispatchEvent(new Event('input', { bubbles: true }));

            // Also dispatch keyboard events to xterm
            const keyEvent = new KeyboardEvent('keydown', {
                key: '1',
                code: 'Digit1',
                keyCode: 49,
                which: 49,
                bubbles: true,
                composed: true
            });
            xtermCore.dispatchEvent(keyEvent);
            return true;
        }

        // Method 3: Claude Code specific - find the select/input container
        const selects = document.querySelectorAll('[data-selectid], [role="listbox"], select');
        for (const select of selects) {
            const options = select.querySelectorAll('option, [role="option"]');
            for (const opt of options) {
                if (opt.textContent.includes('Yes')) {
                    console.log('[ClapTrap] Found select option, selecting...');
                    if (opt.value) {
                        select.value = opt.value;
                        select.dispatchEvent(new Event('change', { bubbles: true }));
                        return true;
                    }
                    opt.click();
                    return true;
                }
            }
        }

        // Method 4: Try to find and click the "Yes" button or option directly
        // Look for elements containing "1" and "Yes" that are clickable
        const allClickable = document.querySelectorAll('button, a, [role="button"], [role="menuitem"], [role="option"], [tabindex="0"], [onclick], .clickable');
        for (const el of allClickable) {
            const text = el.textContent?.trim() || '';
            if (/^1\s*Yes/i.test(text) || text === '1 Yes' || text === 'Yes') {
                console.log('[ClapTrap] Found clickable Yes element:', text);
                el.click();
                el.focus();
                return true;
            }
        }

        // Method 5: Look for any element styled like a button with "Yes"
        const allElements = Array.from(document.querySelectorAll('*'));
        for (const el of allElements) {
            if (el.textContent === '1 Yes' || el.textContent?.trim() === 'Yes') {
                // Check if it or parent has cursor:pointer style
                const style = window.getComputedStyle(el);
                if (style.cursor === 'pointer' || el.closest('[role], button, a')) {
                    console.log('[ClapTrap] Found styled Yes element, clicking');
                    el.click();
                    return true;
                }
            }
        }

        // Method 6: Keyboard events to document body with focus tricks
        console.log('[ClapTrap] Trying keyboard event dispatch...');

        // Try to find any focused input or the main content area
        let target = document.activeElement;
        if (!target || target === document.body) {
            // Find the main content container
            target = document.querySelector('[role="main"], main, .terminal, .content, .monaco-editor') || document.body;
        }

        // Create more comprehensive keyboard event
        const keyboardOpts = {
            key: '1',
            code: 'Digit1',
            keyCode: 49,
            charCode: 49,
            which: 49,
            bubbles: true,
            cancelable: true,
            composed: true,
            isTrusted: false // Note: we can't set this to true from JS
        };

        // Send full sequence
        const keydownEvent = new KeyboardEvent('keydown', keyboardOpts);
        const keypressEvent = new KeyboardEvent('keypress', keyboardOpts);
        const keyupEvent = new KeyboardEvent('keyup', keyboardOpts);

        target.dispatchEvent(keydownEvent);
        target.dispatchEvent(keypressEvent);
        document.dispatchEvent(keydownEvent);
        document.dispatchEvent(keypressEvent);
        window.dispatchEvent(keydownEvent);
        target.dispatchEvent(keyupEvent);

        console.log('[ClapTrap] Sent via DOM events to:', target.tagName || target.nodeName);
        return true;
    }

    // Find Claude prompts by looking for the prompt text patterns
    function findClaudePrompt() {
        const bodyText = document.body.innerText || '';

        for (const pattern of CONFIG.PROMPT_PATTERNS) {
            if (pattern.test(bodyText)) {
                // Found a prompt - check if "1 Yes" is also visible
                if (/1\s+Yes\b/i.test(bodyText) || /1\s+Yes,/i.test(bodyText)) {
                    // Extract the command being asked about
                    const match = bodyText.match(/(?:Allow this bash command\?|Allow reading from|Allow writing to)[^\n]*\n([^\n]+)/i);
                    const command = match ? match[1].trim().substring(0, 80) : 'Command';
                    return { found: true, command: command, promptText: bodyText.substring(0, 200) };
                }
            }
        }
        return { found: false };
    }

    async function scan() {
        if (window.__AC_GLOBAL_SIGNAL !== INSTANCE_ID || state.paused) {
            setTimeout(scan, CONFIG.SCAN_SPEED);
            return;
        }

        const now = Date.now();

        // Cooldown check
        if (now - state.lastActionTime < CONFIG.COOLDOWN) {
            setTimeout(scan, CONFIG.SCAN_SPEED);
            return;
        }

        const prompt = findClaudePrompt();

        if (prompt.found) {
            // Check if this is a new prompt (not the same one we just handled)
            if (state.lastPromptText === prompt.promptText) {
                // Same prompt, might need to try again
                if (now - state.lastActionTime < CONFIG.COOLDOWN * 2) {
                    setTimeout(scan, CONFIG.SCAN_SPEED);
                    return;
                }
            }

            console.log('[ClapTrap] Found Claude prompt! Sending "1"...');

            const success = await sendKeyboardAccept();
            if (success) {
                state.totalClicks++;
                counter.textContent = state.totalClicks;
                state.lastActionTime = Date.now();
                state.lastPromptText = prompt.promptText;

                log(`ACCEPTED from Claude`, '#22c55e', CONFIG.LOGOS.claude);
                log(`  └─ ${prompt.command}`, '#64748b');
            }
        }

        setTimeout(scan, CONFIG.SCAN_SPEED);
    }

    // Draggable
    let isDragging = false, offset = { x: 0, y: 0 };
    header.onmousedown = (e) => { isDragging = true; offset = { x: e.clientX - ui.offsetLeft, y: e.clientY - ui.offsetTop }; };
    document.onmousemove = (e) => { if (isDragging) { ui.style.left = (e.clientX - offset.x) + 'px'; ui.style.top = (e.clientY - offset.y) + 'px'; ui.style.right = 'auto'; } };
    document.onmouseup = () => isDragging = false;

    console.log('%c⚡ CLAPTRAP V2.4 KEYBOARD WARRIOR READY', 'color:#22c55e; font-weight:bold;');
    log("Watching Claude Terminals...", "#22c55e", CONFIG.LOGOS.claude);
    log("Will press '1' to accept prompts", "#64748b");
    log("KEYBOARD ENGINE ENGAGED", "#22c55e");
    scan();
})();
