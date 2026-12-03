/* ==========================================================
   pdf-view.js — shows a PDF as plain pages (no reader toolbar).

   Usage in a page:
     <div class="pdf-pages" data-src="assets/file.pdf"></div>
   Inside a <details> element, the PDF loads the first time
   it is opened. Needs PDF.js (loaded from cdnjs) before this file.
   ========================================================== */

(function () {
    if (!window.pdfjsLib) return;
    pdfjsLib.GlobalWorkerOptions.workerSrc =
        "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";

    async function renderPdf(box) {
        if (box.dataset.loaded) return;
        box.dataset.loaded = "yes";

        var src = box.dataset.src;
        var status = document.createElement("div");
        status.className = "pdf-status";
        status.textContent = "Loading…";
        box.appendChild(status);

        try {
            var pdf = await pdfjsLib.getDocument(src).promise;
            // Draw sharp pages: container width x screen density (capped)
            var width = box.clientWidth || 760;
            var density = Math.min(window.devicePixelRatio || 1, 2) * 1.25;

            for (var n = 1; n <= pdf.numPages; n++) {
                var page = await pdf.getPage(n);
                var base = page.getViewport({ scale: 1 });
                var viewport = page.getViewport({ scale: (width / base.width) * density });

                var canvas = document.createElement("canvas");
                canvas.width = Math.floor(viewport.width);
                canvas.height = Math.floor(viewport.height);
                canvas.setAttribute("role", "img");
                canvas.setAttribute("aria-label", "Page " + n + " of " + pdf.numPages);
                box.insertBefore(canvas, status);

                await page.render({ canvasContext: canvas.getContext("2d"), viewport: viewport }).promise;
            }
            status.remove();
        } catch (err) {
            status.innerHTML = 'This PDF could not be displayed here. <a href="' + src +
                '" target="_blank" rel="noopener">Open it in a new tab</a>.';
        }
    }

    document.querySelectorAll(".pdf-pages").forEach(function (box) {
        var details = box.closest("details");
        if (details) {
            details.addEventListener("toggle", function () {
                if (details.open) renderPdf(box);
            });
            if (details.open) renderPdf(box);
        } else {
            renderPdf(box);
        }
    });
})();
