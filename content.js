// content.js
(async function () {
    const DEBUG = false;
    // Avoid injecting multiple times
    if (window.__amazonScraperInjected) return;
    window.__amazonScraperInjected = true;

    // --- UI: floating action button ---
    function insertButton() {
        const isTransactionsPage = /^https:\/\/www\.amazon\.[^/]+\/cpe\/yourpayments\/transactions/i.test(location.href);
        if (!isTransactionsPage) return; // bail out quietly

        const id = 'amazon-extract-btn';
        if (document.getElementById(id)) return;
        
        const btn = document.createElement('button');
        btn.id = id;
        btn.textContent = 'Extract Amazon Order Items';
        Object.assign(btn.style, {
            position: 'fixed',
            right: '12px',
            bottom: '12px',
            zIndex: 999999,
            padding: '8px 12px',
            background: '#232f3e',
            color: 'white',
            border: 'none',
            borderRadius: '6px',
            cursor: 'pointer',
            boxShadow: '0 2px 6px rgba(0,0,0,.3)',
        });
        btn.addEventListener('click', main);
        document.body.appendChild(btn);
    }
    insertButton();

    // --- Helpers ---
    const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
    const absoluteUrl = (u) => {
        try {
            return new URL(u, location.href).href;
        } catch (e) {
            return null;
        }
    };

    // Extract canonical order ID (e.g., 114-1234567-1234567) from URL
    function getOrderId(url) {
        try {
            const u = new URL(url, location.href);
            const q = u.searchParams.get('orderID') || u.searchParams.get('orderId');
            if (q && /\d{3}-\d{7}-\d{7}/.test(q)) return q;
            const m = u.href.match(/\d{3}-\d{7}-\d{7}/);
            if (m) return m[0];
        } catch (e) { }
        return null;
    }

    // Find the transaction row corresponding to this order (table row preferred)
    function findRowForOrder(orderUrl) {
        const orderId = getOrderId(orderUrl);

        // Helper: given an <a>, climb to the best wrapper for inlining
        function bestContainerFromAnchor(a) {
            return (
                a.closest('.apx-transactions-line-item-component-container') || // your snippet's wrapper
                a.closest('tr') ||
                a.closest('.a-row') ||
                a.closest('[data-component-type]') ||
                a.parentElement
            );
        }

        // 1) Fast path: find anchor via orderId in href (your snippet has it in href)
        if (orderId) {
            const a = document.querySelector(`a[href*="${orderId}"]`);
            if (a) return bestContainerFromAnchor(a);
        }

        // 2) Fallback: match anchor by visible text "Order #<id>"
        if (orderId) {
            const anchors = Array.from(document.querySelectorAll('a'));
            const a2 = anchors.find(el => el.textContent && el.textContent.replace(/\s+/g, ' ').includes(`Order #${orderId}`));
            if (a2) return bestContainerFromAnchor(a2);
        }

        // 3) Last resort: try matching full URL (params sometimes vary)
        try {
            const escaped = CSS.escape(orderUrl);
            const a3 =
                document.querySelector(`a[href="${escaped}"]`) ||
                document.querySelector(`a[href^="${escaped.split('?')[0]}"]`);
            if (a3) return bestContainerFromAnchor(a3);
        } catch (e) { }

        return null;
    }


    // Escape minimal HTML
    function escapeHtml(s) {
        return String(s || '')
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#039;');
    }

    // Insert a styled inline block after the row with items
    function insertInlineDetails(anchorRow, entry) {
        if (!anchorRow) return false;

        const key = getOrderId(entry.orderUrl) || entry.orderUrl;

        // Avoid duplicates: if next sibling is already our container for this order, just refresh
        const existing = anchorRow.nextElementSibling;
        if (existing && existing.dataset && existing.dataset.amzItemsFor === key) {
            const list = existing.querySelector('.amz-items-list');
            if (list) list.innerHTML = renderItemsHtml(entry.items);
            return true;
        }

        const container =
            document.createElement(anchorRow.tagName === 'TR' ? 'tr' : 'div');
        container.dataset.amzItemsFor = key;

        if (anchorRow.tagName === 'TR') {
            const colCount = anchorRow.children.length || 1;
            container.innerHTML = `
        <td colspan="${colCount}">
          <div class="amz-items-wrap" style="margin:6px 10px 4px 10px; padding:10px 12px; background:#f6f7f8; border-left:4px solid #ff9a00; border-radius:6px;">
            <div style="display:flex; align-items:center; gap:8px; margin-bottom:6px;">
              <span style="font-weight:600; color:#232f3e;">Items in this order</span>
              <a href="${entry.orderUrl}" target="_blank" style="font-size:12px; color:#0073bb; text-decoration:none;">(open details)</a>
            </div>
            <div class="amz-items-list" style="line-height:1.5;">${renderItemsHtml(
                entry.items
            )}</div>
          </div>
        </td>
      `;
        } else {
            container.className = 'amz-items-inline';
            container.style.cssText = 'margin:6px 0 8px 0;';
            container.innerHTML = `
        <div class="amz-items-wrap" style="margin:6px 10px 4px 10px; padding:10px 12px; background:#f6f7f8; border-left:4px solid #ff9a00; border-radius:6px;">
          <div style="display:flex; align-items:center; gap:8px; margin-bottom:6px;">
            <span style="font-weight:600; color:#232f3e;">Items in this order</span>
            <a href="${entry.orderUrl}" target="_blank" style="font-size:12px; color:#0073bb; text-decoration:none;">(open details)</a>
          </div>
          <div class="amz-items-list" style="line-height:1.5;">${renderItemsHtml(
                entry.items
            )}</div>
        </div>
      `;
        }

        anchorRow.after(container);
        return true;

        function renderItemsHtml(items) {
            if (!items || !items.length) {
                return `<div style="color:#666;">(No items found — tweak selectors?)</div>`;
            }
            return items.map(it => {
                const qty = it.qty ?? 1;
                const price = it.price ? ` <span style="color:#555">(${it.price})</span>` : '';
                return `• ${escapeHtml(it.title)} <span style="color:#555">x${qty}</span>${price}`;
            }).join('<br>');
        }
    }

    // Tiny toast
    function toast(msg) {
        const el = document.createElement('div');
        el.textContent = msg;
        Object.assign(el.style, {
            position: 'fixed',
            left: '50%',
            bottom: '18px',
            transform: 'translateX(-50%)',
            background: '#232f3e',
            color: '#fff',
            padding: '8px 12px',
            borderRadius: '6px',
            zIndex: 999999,
            fontSize: '13px',
            boxShadow: '0 2px 8px rgba(0,0,0,.3)',
        });
        document.body.appendChild(el);
        setTimeout(() => el.remove(), 2200);
    }

    // Optional fallback panel for unmatched entries so nothing is lost
    function injectFallbackPanel(unmatched) {
        // noop for now
    }

    function showInlineMessage(anchorRow, orderUrl, message) {
        if (!anchorRow) return;
        const key = getOrderId(orderUrl) || orderUrl;

        // If our container already exists, just swap the list content
        const existing = anchorRow.nextElementSibling;
        if (existing && existing.dataset && existing.dataset.amzItemsFor === key) {
            const list = existing.querySelector('.amz-items-list');
            if (list) { list.innerHTML = `<span style="color:#666">${escapeHtml(message)}</span>`; }
            return;
        }

        // otherwise create it once (uses same markup as insertInlineDetails)
        insertInlineDetails(anchorRow, { orderUrl, items: [] });
        const list = anchorRow.nextElementSibling?.querySelector('.amz-items-list');
        if (list) { list.innerHTML = `<span style="color:#666">${escapeHtml(message)}</span>`; }
    }

    // Attach results inline, with fallback + toast
    function injectResults(results) {
        let attached = 0;
        const unmatched = [];
        for (const entry of results) {
            const row = findRowForOrder(entry.orderUrl);
            if (row && insertInlineDetails(row, entry)) {
                attached++;
            } else {
                unmatched.push(entry);
            }
        }
        if (unmatched.length) injectFallbackPanel(unmatched);
        toast(`Inserted items for ${attached} order(s)`);
    }

    // Collect candidate order-detail links from current page
    function collectOrderLinks() {
        const links = Array.from(document.querySelectorAll('a[href]'));
        const hrefs = links.map(a => a.href);

        // Include the summary/edit flavor you have
        const candidates = hrefs.filter(h =>
            /\/gp\/your-account\/order-details|\/gp\/css\/order-details|\/order\/details|\/gp\/your-orders|\/order-history|\/gp\/css\/summary\/edit\.html\?orderID=/i.test(h)
        );

        return Array.from(new Set(candidates)); // uniq
    }

    // Parse an order details HTML page into a list of items
    function parseOrderHtml(html, url) {
        const doc = new DOMParser().parseFromString(html, 'text/html');
        const items = [];
        const DEBUG = true; // flip to false when happy

        // Primary pattern: each purchased item block often looks like your snippet
        // Parent container:
        const containers = Array.from(
            doc.querySelectorAll('[data-component="purchasedItemsRightGrid"], [data-component="purchased-items-right-grid"]')
        );

        if (DEBUG) console.log('[AMZ] purchasedItemsRightGrid containers:', containers.length, url);

        // Helper: trim/collapse whitespace
        const clean = s => (s || '').replace(/\s+/g, ' ').trim();

        containers.forEach(c => {
            // ---- Title (exactly what you asked for)
            const titleA =
                c.querySelector('[data-component="itemTitle"] a') ||
                c.querySelector('[data-component="itemTitle"] .a-link-normal');

            const title = clean(titleA?.textContent);

            // ---- Quantity (if present)
            let qty = 1;
            const qtyEl = c.querySelector('[data-component="quantity"]');
            if (qtyEl) {
                const m = qtyEl.textContent.match(/\b(?:qty|quantity)\s*[:\-]?\s*(\d{1,3})\b/i) ||
                    qtyEl.textContent.match(/\b(\d{1,3})\b/);
                if (m) qty = parseInt(m[1], 10);
            } else {
                // fallback: scan container text
                const m2 = (c.innerText || '').match(/\b(?:qty|quantity)\s*[:\-]?\s*(\d{1,3})\b/i);
                if (m2) qty = parseInt(m2[1], 10);
            }

            // ---- Price (optional, nice to have)
            const price = clean(c.querySelector('[data-component="unitPrice"] .a-offscreen')?.textContent);

            // ---- ASIN (optional)
            let asin = null;
            const href = titleA?.getAttribute('href') || '';
            const asinMatch = href.match(/\/(?:dp|gp\/product)\/([A-Z0-9]{10})/i);
            if (asinMatch) asin = asinMatch[1].toUpperCase();

            if (title) {
                items.push({ title, qty, price, asin, source: url });
            }
        });

        // Deduplicate by title+asin
        const seen = new Set();
        const unique = [];
        for (const it of items) {
            const key = (it.asin || '') + '|' + it.title.toLowerCase();
            if (!seen.has(key)) {
                seen.add(key);
                unique.push(it);
            }
        }

        if (DEBUG) console.log('[AMZ] Parsed items =>', unique);
        return unique;
    }



    // --- Main flow ---
    // --- Main flow ---
    async function main() {
        try {
            const btn = document.getElementById('amazon-extract-btn');
            btn.disabled = true;
            btn.textContent = 'Working... (be patient)';

            const links = collectOrderLinks();
            if (!links.length) {
                alert('No order links found on this page. Try your "Your Orders" / "Transactions" page first.');
                btn.disabled = false;
                btn.textContent = 'Extract Amazon Order Items';
                return;
            }

            let attached = 0;
            const delayMs = 200;

            for (let i = 0; i < links.length; i++) {
                const url = absoluteUrl(links[i]);
                if (!url) continue;

                // Find the matching transaction block and show a placeholder immediately
                const row = findRowForOrder(url);
                if (row) showInlineMessage(row, url, 'Loading items…');

                try {
                    const resp = await fetch(url, {
                        credentials: 'include',
                        method: 'GET',
                        headers: { 'Accept': 'text/html' }
                    });
                    const text = await resp.text();

                    if (DEBUG) {
                        console.groupCollapsed('[AMZ] FETCH', i + 1, '/', links.length, url);
                        console.log('status:', resp.status, 'length:', text.length);
                        if (i === 0) {
                            const blob = new Blob([text], { type: 'text/html' });
                            const viewUrl = URL.createObjectURL(blob);
                            console.log('Preview HTML:', viewUrl);
                            window.open(viewUrl, '_blank', 'noopener,noreferrer');
                        }
                        console.groupEnd();
                    }

                    const parsed = parseOrderHtml(text, url);
                    if (row) {
                        insertInlineDetails(row, { orderUrl: url, items: parsed });
                        attached++;
                    }

                } catch (e) {
                    console.warn('Fetch/parse failed for', url, e);
                    if (row) showInlineMessage(row, url, '⚠️ Could not load items');
                }

                await sleep(delayMs);
            }

            toast(`Inserted items for ${attached} order(s)`);
            btn.textContent = 'Done';
            setTimeout(() => {
                btn.disabled = false;
                btn.textContent = 'Extract Amazon Order Items';
            }, 2000);

        } catch (err) {
            console.error(err);
            alert('Error during extraction: ' + err.message);
            const btn = document.getElementById('amazon-extract-btn');
            if (btn) {
                btn.disabled = false;
                btn.textContent = 'Extract Amazon Order Items';
            }
        }
    }

})();
