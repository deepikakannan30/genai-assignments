(function () {
  "use strict";

  const config = window.APP_CONFIG;

  function setText(id, value) {
    const element = document.getElementById(id);
    if (element) {
      element.textContent = value;
    }
  }

  function initializeBranding() {
    document.title = config.productName;
    setText("organization-name", config.organizationName);
    setText("product-name", config.productName);
    setText("footer-organization", config.organizationName);
    setText("footer-text", config.footerText);
    setText("footer-version", config.version);
    setText("copyright-year", String(new Date().getFullYear()));

    const logo = document.getElementById("brand-logo");
    if (!logo) {
      return;
    }

    logo.src = config.logoFile;
    logo.addEventListener("error", function () {
      logo.hidden = true;
    });
  }

  function initializeTheme() {
    const themeToggle = document.getElementById("theme-toggle");
    if (!themeToggle) {
      return;
    }

    let isDark = false;

    function updateTheme() {
      document.documentElement.dataset.theme = isDark ? "dark" : "light";
      themeToggle.setAttribute("aria-label", isDark ? "Switch to light theme" : "Switch to dark theme");
      themeToggle.setAttribute("title", isDark ? "Switch to light theme" : "Switch to dark theme");
    }

    themeToggle.addEventListener("click", function () {
      isDark = !isDark;
      updateTheme();
    });

    updateTheme();
  }

  function normalizeGitHubUrl(value) {
    const trimmedValue = value.trim();
    if (!trimmedValue) {
      return { error: "Enter a GitHub file link." };
    }

    let url;
    try {
      url = new URL(trimmedValue);
    } catch (error) {
      return { error: "Enter a valid GitHub file link." };
    }

    if (url.protocol !== "https:" || url.username || url.password || url.search || url.hash) {
      return { error: "Enter a valid GitHub file link without query parameters or fragments." };
    }

    const segments = url.pathname.split("/").filter(Boolean);

    if (url.hostname === "github.com") {
      if (
        segments.length < 5 ||
        segments[2] !== "blob" ||
        !segments[0] ||
        !segments[1] ||
        !segments[3] ||
        !segments.slice(4).join("/")
      ) {
        return { error: "Use a GitHub file link containing /owner/repo/blob/branch/path." };
      }

      return {
        fileUrl: url.toString(),
        rawUrl: `https://raw.githubusercontent.com/${segments[0]}/${segments[1]}/${segments.slice(3).join("/")}`
      };
    }

    if (url.hostname === "raw.githubusercontent.com") {
      if (
        segments.length < 4 ||
        !segments[0] ||
        !segments[1] ||
        !segments[2] ||
        !segments.slice(3).join("/")
      ) {
        return { error: "Use a valid raw.githubusercontent.com file link." };
      }

      return {
        fileUrl: `https://github.com/${segments[0]}/${segments[1]}/blob/${segments.slice(2).join("/")}`,
        rawUrl: url.toString()
      };
    }

    return { error: "Use a github.com or raw.githubusercontent.com link." };
  }

  function setFieldError(element, message) {
    element.textContent = message;
  }

  function escapeHtml(value) {
    return value
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }

  function renderInlineMarkdown(value) {
    const codeTokens = [];
    let escaped = escapeHtml(value).replace(/`([^`\n]+)`/g, function (_, code) {
      const token = `\u0000CODE${codeTokens.length}\u0000`;
      codeTokens.push(`<code>${code}</code>`);
      return token;
    });

    escaped = escaped
      .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
      .replace(/__([^_]+)__/g, "<strong>$1</strong>")
      .replace(/\*([^*]+)\*/g, "<em>$1</em>")
      .replace(/_([^_]+)_/g, "<em>$1</em>");

    return escaped.replace(/\u0000CODE(\d+)\u0000/g, function (_, index) {
      return codeTokens[Number(index)];
    });
  }

  function renderMarkdown(markdown) {
    const lines = String(markdown || "").replace(/\r\n?/g, "\n").split("\n");
    const output = [];
    let index = 0;

    while (index < lines.length) {
      const line = lines[index];
      const heading = line.match(/^(#{1,4})\s+(.+)$/);
      const fence = line.match(/^```(\w*)\s*$/);
      const tableDivider = lines[index + 1] && /^\s*\|?\s*:?-{3,}:?\s*(\|\s*:?-{3,}:?\s*)+\|?\s*$/.test(lines[index + 1]);

      if (heading) {
        const level = heading[1].length;
        output.push(`<h${level}>${renderInlineMarkdown(heading[2])}</h${level}>`);
        index += 1;
      } else if (fence) {
        const codeLines = [];
        index += 1;
        while (index < lines.length && !/^```\s*$/.test(lines[index])) {
          codeLines.push(lines[index]);
          index += 1;
        }
        output.push(`<pre><code>${escapeHtml(codeLines.join("\n"))}</code></pre>`);
        index += 1;
      } else if (line.trim().startsWith("|") && tableDivider) {
        const headers = line.split("|").slice(1, -1).map((cell) => cell.trim());
        const rows = [];
        index += 2;
        while (index < lines.length && lines[index].trim().startsWith("|")) {
          rows.push(lines[index].split("|").slice(1, -1).map((cell) => cell.trim()));
          index += 1;
        }
        output.push(
          `<table><thead><tr>${headers.map((cell) => `<th>${renderInlineMarkdown(cell)}</th>`).join("")}</tr></thead>` +
          `<tbody>${rows.map((row) => `<tr>${row.map((cell) => `<td>${renderInlineMarkdown(cell)}</td>`).join("")}</tr>`).join("")}</tbody></table>`
        );
      } else if (/^\s*[-*+]\s+/.test(line)) {
        const items = [];
        while (index < lines.length && /^\s*[-*+]\s+/.test(lines[index])) {
          items.push(lines[index].replace(/^\s*[-*+]\s+/, ""));
          index += 1;
        }
        output.push(`<ul>${items.map((item) => `<li>${renderInlineMarkdown(item)}</li>`).join("")}</ul>`);
      } else if (/^\s*\d+[.)]\s+/.test(line)) {
        const items = [];
        while (index < lines.length && /^\s*\d+[.)]\s+/.test(lines[index])) {
          items.push(lines[index].replace(/^\s*\d+[.)]\s+/, ""));
          index += 1;
        }
        output.push(`<ol>${items.map((item) => `<li>${renderInlineMarkdown(item)}</li>`).join("")}</ol>`);
      } else if (line.trim()) {
        const paragraphLines = [];
        while (
          index < lines.length &&
          lines[index].trim() &&
          !/^#{1,4}\s+/.test(lines[index]) &&
          !/^```/.test(lines[index]) &&
          !/^\s*[-*+]\s+/.test(lines[index]) &&
          !/^\s*\d+[.)]\s+/.test(lines[index])
        ) {
          paragraphLines.push(lines[index].trim());
          index += 1;
        }
        output.push(`<p>${renderInlineMarkdown(paragraphLines.join(" "))}</p>`);
      } else {
        index += 1;
      }
    }

    return output.join("");
  }

  function getFileName(fileUrl) {
    try {
      const pathname = new URL(fileUrl).pathname;
      return decodeURIComponent(pathname.split("/").filter(Boolean).pop() || "code-review");
    } catch (error) {
      return "code-review";
    }
  }

  function initializeForm() {
    const form = document.getElementById("review-form");
    const fileUrlInput = document.getElementById("file-url");
    const fileUrlError = document.getElementById("file-url-error");
    const focusAreaGroup = document.getElementById("focus-area-group");
    const focusAreaError = document.getElementById("focus-area-error");
    const instructions = document.getElementById("instructions");
    const instructionCount = document.getElementById("instruction-count");
    const submitButton = form ? form.querySelector('button[type="submit"]') : null;
    const resetButton = form ? form.querySelector('button[type="reset"]') : null;
    const resultContent = document.getElementById("result-content");
    const recentEmpty = document.getElementById("recent-empty");
    const recentList = document.getElementById("recent-list");

    if (
      !form ||
      !fileUrlInput ||
      !fileUrlError ||
      !focusAreaGroup ||
      !focusAreaError ||
      !instructions ||
      !instructionCount ||
      !submitButton ||
      !resetButton ||
      !resultContent ||
      !recentEmpty ||
      !recentList
    ) {
      return;
    }

    let activeController = null;
    let elapsedInterval = null;
    let statusInterval = null;
    let requestStartedAt = 0;
    let latestReviewMarkdown = "";
    const recentReviews = [];

    const loadingMessages = [
      "Connecting to n8n",
      "Fetching the code from GitHub",
      "Reviewing with AI",
      "Preparing your review"
    ];

    function setButtonsDisabled(disabled) {
      submitButton.disabled = disabled;
      resetButton.disabled = disabled;
    }

    function addRecentReview(fileUrl, elapsedSeconds) {
      const fileName = getFileName(fileUrl);
      recentReviews.unshift({
        fileName,
        elapsedSeconds,
        completedAt: new Date()
      });

      if (recentReviews.length > 5) {
        recentReviews.pop();
      }

      recentEmpty.hidden = true;
      recentList.replaceChildren(
        ...recentReviews.map(function (review) {
          const item = document.createElement("li");
          const name = document.createElement("strong");
          const time = document.createElement("time");
          name.textContent = review.fileName;
          name.title = review.fileName;
          time.dateTime = review.completedAt.toISOString();
          time.textContent = `${review.elapsedSeconds}s`;
          item.append(name, time);
          return item;
        })
      );
    }

    function stopRequestTimers() {
      window.clearInterval(elapsedInterval);
      window.clearInterval(statusInterval);
      elapsedInterval = null;
      statusInterval = null;
    }

    function renderLoadingState() {
      let messageIndex = 0;
      resultContent.innerHTML =
        '<div class="loading-state">' +
          '<div class="spinner" aria-hidden="true"></div>' +
          '<h3>Review in progress</h3>' +
          `<p id="loading-status" class="loading-status">${loadingMessages[0]}</p>` +
          '<p id="elapsed-time" class="elapsed-time">Elapsed: 0s</p>' +
          '<button id="cancel-request" type="button" class="button button-secondary">Cancel</button>' +
        "</div>";

      requestStartedAt = Date.now();
      const loadingStatus = document.getElementById("loading-status");
      const elapsedTime = document.getElementById("elapsed-time");
      const cancelButton = document.getElementById("cancel-request");

      statusInterval = window.setInterval(function () {
        messageIndex = (messageIndex + 1) % loadingMessages.length;
        loadingStatus.textContent = loadingMessages[messageIndex];
      }, 3000);

      elapsedInterval = window.setInterval(function () {
        elapsedTime.textContent = `Elapsed: ${Math.floor((Date.now() - requestStartedAt) / 1000)}s`;
      }, 1000);

      cancelButton.addEventListener("click", function () {
        if (activeController) {
          activeController.abort();
        }
      });
    }

    function renderErrorState(message) {
      stopRequestTimers();
      setButtonsDisabled(false);
      activeController = null;
      resultContent.innerHTML =
        '<div class="error-state" role="alert">' +
          '<div class="error-icon" aria-hidden="true">' +
            '<svg viewBox="0 0 24 24"><path d="M12 8v5m0 4h.01M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/></svg>' +
          "</div>" +
          "<h3>Review could not be completed</h3>" +
          `<p>${escapeHtml(message)}</p>` +
          '<button type="button" class="button button-secondary" data-retry>Try again</button>' +
        "</div>";

      resultContent.querySelector("[data-retry]").addEventListener("click", function () {
        form.requestSubmit();
      });
    }

    function downloadReview(markdown, fileName) {
      const blob = new Blob([markdown], { type: "text/markdown;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = `${fileName.replace(/\.[^.]+$/, "")}-review.md`;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      URL.revokeObjectURL(url);
    }

    function renderSuccessState(fileUrl, review, elapsedSeconds) {
      stopRequestTimers();
      setButtonsDisabled(false);
      activeController = null;
      latestReviewMarkdown = review;
      const fileName = getFileName(fileUrl);
      addRecentReview(fileUrl, elapsedSeconds);

      resultContent.innerHTML =
        '<div class="review-result">' +
          '<div class="review-summary">' +
            '<div>' +
              "<h3>Review completed</h3>" +
              `<p>${escapeHtml(fileName)} &middot; Completed in ${elapsedSeconds}s</p>` +
            "</div>" +
            '<div class="review-actions">' +
              '<button type="button" class="button button-secondary button-small" data-copy>' +
                '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M8 8h11v11H8zM5 16H4V5h11v1"/></svg>Copy' +
              "</button>" +
              '<button type="button" class="button button-secondary button-small" data-download>' +
                '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M12 3v12m-5-5l5 5 5-5M5 21h14"/></svg>Download' +
              "</button>" +
            "</div>" +
          "</div>" +
          `<div class="markdown-body">${renderMarkdown(review)}</div>` +
          '<p class="copy-status" role="status"></p>' +
        "</div>";

      resultContent.querySelector("[data-copy]").addEventListener("click", async function () {
        const copyStatus = resultContent.querySelector(".copy-status");
        try {
          await navigator.clipboard.writeText(latestReviewMarkdown);
          copyStatus.textContent = "Review copied.";
        } catch (error) {
          copyStatus.textContent = "Copy failed. Select the review text and copy it manually.";
        }
      });

      resultContent.querySelector("[data-download]").addEventListener("click", function () {
        downloadReview(latestReviewMarkdown, fileName);
      });
    }

    async function submitReview(payload) {
      activeController = new AbortController();
      const controller = activeController;
      const timeoutId = window.setTimeout(function () {
        controller.abort("timeout");
      }, config.timeoutMs);

      setButtonsDisabled(true);
      renderLoadingState();

      try {
        const response = await fetch(config.webhookUrl, {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify(payload),
          signal: controller.signal
        });

        if (!response.ok) {
          const messages = {
            404: "Workflow not active. Publish the workflow in n8n and try again.",
            429: "Rate limit reached. Wait a moment and try again.",
            500: "Workflow step failed. Check Executions in n8n for details."
          };
          throw new Error(messages[response.status] || `n8n returned HTTP ${response.status}.`);
        }

        const text = await response.text();
        if (!text.trim()) {
          throw new Error("n8n returned an empty response.");
        }

        let data;
        try {
          data = JSON.parse(text);
        } catch (error) {
          throw new Error("n8n returned an invalid response.");
        }

        if (data.status !== "success" || typeof data.review !== "string" || !data.review.trim()) {
          throw new Error("n8n returned an incomplete review response.");
        }

        const elapsedSeconds = Math.max(1, Math.round((Date.now() - requestStartedAt) / 1000));
        renderSuccessState(data.file || payload.fileUrl, data.review, elapsedSeconds);
      } catch (error) {
        if (controller.signal.aborted) {
          if (controller.signal.reason === "timeout") {
            renderErrorState("The request timed out after 5 minutes.");
          } else {
            renderErrorState("Request cancelled by user.");
          }
          return;
        }

        if (error instanceof TypeError) {
          renderErrorState("Cannot reach n8n. Check that n8n is running and CORS is set to *.");
          return;
        }

        renderErrorState(error.message || "An unexpected error occurred.");
      } finally {
        window.clearTimeout(timeoutId);
      }
    }

    function clearFileUrlError() {
      fileUrlInput.removeAttribute("aria-invalid");
      setFieldError(fileUrlError, "");
    }

    function clearFocusAreaError() {
      focusAreaGroup.removeAttribute("aria-invalid");
      setFieldError(focusAreaError, "");
    }

    function updateInstructionCount() {
      instructionCount.textContent = `${instructions.value.length} / 500`;
    }

    fileUrlInput.addEventListener("input", clearFileUrlError);
    focusAreaGroup.addEventListener("change", clearFocusAreaError);
    instructions.addEventListener("input", updateInstructionCount);

    form.addEventListener("submit", function (event) {
      event.preventDefault();

      const normalized = normalizeGitHubUrl(fileUrlInput.value);
      const selectedFocusAreas = Array.from(form.querySelectorAll('input[name="focusArea"]:checked'));
      let isValid = true;

      clearFileUrlError();
      clearFocusAreaError();

      if (normalized.error) {
        fileUrlInput.setAttribute("aria-invalid", "true");
        setFieldError(fileUrlError, normalized.error);
        isValid = false;
      }

      if (selectedFocusAreas.length === 0) {
        focusAreaGroup.setAttribute("aria-invalid", "true");
        setFieldError(focusAreaError, "Select at least one review focus.");
        isValid = false;
      }

      if (!isValid) {
        const firstInvalidElement = normalized.error ? fileUrlInput : form.querySelector('input[name="focusArea"]');
        firstInvalidElement.focus();
        return;
      }

      submitReview({
        fileUrl: normalized.fileUrl,
        rawUrl: normalized.rawUrl,
        focusAreas: selectedFocusAreas.map((checkbox) => checkbox.value),
        instructions: instructions.value.trim()
      });
    });

    form.addEventListener("reset", function () {
      window.setTimeout(function () {
        clearFileUrlError();
        clearFocusAreaError();
        updateInstructionCount();
        latestReviewMarkdown = "";
        if (activeController) {
          activeController.abort();
        }
        stopRequestTimers();
        setButtonsDisabled(false);
      }, 0);
    });
  }

  initializeBranding();
  initializeTheme();
  initializeForm();
})();
