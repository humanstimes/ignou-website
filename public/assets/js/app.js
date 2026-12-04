/**
 * IGNOUS (ignous.in) - Frontend Interactive Script
 * Handles Download Ad Interstitial Modal, PDF Previewer, Mobile Menu & Search
 */
document.addEventListener('DOMContentLoaded', function () {
    // 1. Mobile Menu Toggle
    const mobileBtn = document.getElementById('mobileMenuBtn');
    const mainNav = document.getElementById('mainNav');
    if (mobileBtn && mainNav) {
        mobileBtn.addEventListener('click', function () {
            mainNav.classList.toggle('open');
        });
    }

    // 2. Download Material Ad Interstitial Modal ("Click on Download -> Show Ad")
    const dlModal = document.getElementById('downloadAdModal');
    const closeDlModalBtn = document.getElementById('closeDlModalBtn');
    const dlModalTitle = document.getElementById('dlModalTitle');
    const dlTimerCount = document.getElementById('dlTimerCount');
    const dlTimerInline = document.getElementById('dlTimerInline');
    const dlStatusHeading = document.getElementById('dlStatusHeading');
    const dlStatusSub = document.getElementById('dlStatusSub');
    const dlFinalBtn = document.getElementById('dlFinalBtn');
    const dlPreviewInsideBtn = document.getElementById('dlPreviewInsideBtn');
    let countdownInterval = null;
    let currentPdfUrl = '';
    let currentPdfTitle = '';

    function toPreviewUrl(url) {
        if (!url) return '';
        const match = url.match(/drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]+)/);
        if (match && match[1]) {
            return 'https://drive.google.com/file/d/' + match[1] + '/preview';
        }
        return url;
    }

    function openDownloadAdModal(url, title) {
        currentPdfUrl = url;
        currentPdfTitle = title || 'IGNOU Material PDF';
        const defaultWait = dlModal ? parseInt(dlModal.getAttribute('data-timer') || '5', 10) : 0;

        if (!dlModal) {
            window.open(url, '_blank', 'noopener');
            return;
        }

        if (dlModalTitle) dlModalTitle.textContent = currentPdfTitle;
        if (dlFinalBtn) dlFinalBtn.href = url;

        dlModal.classList.add('active');
        dlModal.setAttribute('aria-hidden', 'false');

        if (countdownInterval) clearInterval(countdownInterval);

        let remaining = isNaN(defaultWait) ? 5 : defaultWait;

        if (remaining <= 0) {
            unlockDownloadButton();
            return;
        }

        if (dlTimerCount) dlTimerCount.textContent = remaining;
        if (dlTimerInline) dlTimerInline.textContent = remaining;
        if (dlStatusHeading) dlStatusHeading.textContent = 'Generating direct IGNOU PDF link...';
        if (dlStatusSub) dlStatusSub.innerHTML = 'Your free IGNOU document download will unlock in <strong>' + remaining + '</strong> seconds.';
        if (dlFinalBtn) {
            dlFinalBtn.classList.add('disabled-link');
            dlFinalBtn.innerHTML = '<i class="fa-solid fa-hourglass-half"></i> Please Wait (' + remaining + 's)...';
        }

        countdownInterval = setInterval(function () {
            remaining -= 1;
            if (remaining <= 0) {
                clearInterval(countdownInterval);
                unlockDownloadButton();
            } else {
                if (dlTimerCount) dlTimerCount.textContent = remaining;
                if (dlTimerInline) dlTimerInline.textContent = remaining;
                if (dlFinalBtn) {
                    dlFinalBtn.innerHTML = '<i class="fa-solid fa-hourglass-half"></i> Please Wait (' + remaining + 's)...';
                }
            }
        }, 1000);
    }

    function unlockDownloadButton() {
        if (dlTimerCount) dlTimerCount.innerHTML = '<i class="fa-solid fa-check text-emerald"></i>';
        if (dlStatusHeading) dlStatusHeading.textContent = 'Your IGNOU Material PDF Link is Ready!';
        if (dlStatusSub) dlStatusSub.textContent = 'Click "Download Official PDF Now" below or preview it directly in your browser.';
        if (dlFinalBtn) {
            dlFinalBtn.classList.remove('disabled-link');
            dlFinalBtn.innerHTML = '<i class="fa-solid fa-file-arrow-down"></i> Download Official PDF Now';
        }
    }

    document.addEventListener('click', function (e) {
        const dlTrigger = e.target.closest('.trigger-download-ad');
        if (dlTrigger) {
            e.preventDefault();
            const url = dlTrigger.getAttribute('data-url') || dlTrigger.getAttribute('href');
            const title = dlTrigger.getAttribute('data-title') || 'IGNOU Study Material PDF';
            openDownloadAdModal(url, title);
            return;
        }

        const previewTrigger = e.target.closest('.trigger-pdf-preview');
        if (previewTrigger) {
            e.preventDefault();
            const url = previewTrigger.getAttribute('data-url') || previewTrigger.getAttribute('href');
            const title = previewTrigger.getAttribute('data-title') || 'IGNOU PDF Preview';
            openPdfPreviewModal(url, title);
        }
    });

    if (closeDlModalBtn && dlModal) {
        closeDlModalBtn.addEventListener('click', function () {
            dlModal.classList.remove('active');
            if (countdownInterval) clearInterval(countdownInterval);
        });
    }

    if (dlPreviewInsideBtn) {
        dlPreviewInsideBtn.addEventListener('click', function () {
            if (dlModal) dlModal.classList.remove('active');
            if (countdownInterval) clearInterval(countdownInterval);
            openPdfPreviewModal(currentPdfUrl, currentPdfTitle);
        });
    }

    // 3. Built-In PDF Preview Modal
    const pdfModal = document.getElementById('pdfPreviewModal');
    const pdfIframe = document.getElementById('pdfPreviewIframe');
    const pdfTitle = document.getElementById('pdfPreviewTitle');
    const pdfExternalBtn = document.getElementById('pdfPreviewExternalBtn');
    const closePdfBtn = document.getElementById('closePdfPreviewBtn');

    function openPdfPreviewModal(url, title) {
        if (!pdfModal || !pdfIframe) {
            window.open(url, '_blank', 'noopener');
            return;
        }
        if (pdfTitle) pdfTitle.textContent = title || 'IGNOU Document Preview';
        if (pdfExternalBtn) pdfExternalBtn.href = url;
        pdfIframe.src = toPreviewUrl(url);
        pdfModal.classList.add('active');
    }

    if (closePdfBtn && pdfModal) {
        closePdfBtn.addEventListener('click', function () {
            pdfModal.classList.remove('active');
            if (pdfIframe) pdfIframe.src = 'about:blank';
        });
    }

    // Close modals on backdrop click
    window.addEventListener('click', function (e) {
        if (e.target === dlModal) {
            dlModal.classList.remove('active');
            if (countdownInterval) clearInterval(countdownInterval);
        }
        if (e.target === pdfModal) {
            pdfModal.classList.remove('active');
            if (pdfIframe) pdfIframe.src = 'about:blank';
        }
    });
});
