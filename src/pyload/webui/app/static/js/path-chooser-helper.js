/**
 * PathChooserHelper - Reusable helper for path/file chooser modal dialogs
 * Used by SettingsUI and PackageUI to avoid code duplication
 * Shared across all themes
 */
class PathChooserHelper {
  /**
   * Initialize a path chooser modal
   * @param {Object} options - Configuration options
   * @param {string} options.modalId - The ID of the modal element (e.g., 'path_chooser')
   * @param {string} options.iframeId - The ID of the iframe element (e.g., 'chooser_ifrm')
   * @param {string} options.titleId - The ID of the title element (e.g., 'chooser_title')
   * @param {string} options.pathDisplayId - The ID of the path display element (e.g., 'path_p')
   * @param {string} options.confirmButtonId - The ID of the confirm button (e.g., 'chooser_confirm_button')
   * @param {string} options.pathType0Id - The ID of the relative path radio (e.g., 'path_type0')
   * @param {string} options.pathType1Id - The ID of the absolute path radio (e.g., 'path_type1')
   * @param {string} options.filechooserUrl - The URL for the filechooser endpoint
   * @param {string} options.pathchooserUrl - The URL for the pathchooser endpoint
   * @param {string} options.selectFileText - Localized text for "Select File"
   * @param {string} options.selectFolderText - Localized text for "Select Folder"
   * @param {boolean} options.escapeTargetInput - Whether to escape pipe characters in target input (for settings)
   */
  static init(options) {
    const {
      modalId,
      iframeId,
      titleId,
      pathDisplayId,
      confirmButtonId,
      pathType0Id,
      pathType1Id,
      filechooserUrl,
      pathchooserUrl,
      selectFileText,
      selectFolderText,
      escapeTargetInput = false
    } = options;

    // Path type radio button handlers
    $(`#${pathType0Id}, #${pathType1Id}`).click(function() {
      const iframe = document.getElementById(iframeId).contentWindow;
      const isAbsolute = $(this).val() === "1";
      if (isAbsolute !== iframe.isabsolute) {
        iframe.location.href = isAbsolute ? iframe.abspath : iframe.relpath;
      }
      return false;
    });

    // Modal show handler
    $(`#${modalId}`).on("show.bs.modal", (e) => {
      const chooserIfrm = $(e.currentTarget).find(`#${iframeId}`);
      const $relatedTarget = $(e.relatedTarget);
      const browseFor = $relatedTarget.data('browsefor');
      let targetInput = $relatedTarget.data('targetinput');

      if (escapeTargetInput && targetInput) {
        targetInput = targetInput.replace("|", "\\|");
      }

      // Always store targetInput if available
      if (targetInput) {
        $(e.currentTarget).data('targetinput', targetInput);
      }

      if (browseFor) {
        chooserIfrm.height(Math.max($(window).height() - 200, 150));
        const val = targetInput ? encodeURIComponent($(targetInput).val()) : "";
        if (browseFor === "file") {
          $(e.currentTarget).find(`#${titleId}`).text(selectFileText);
          chooserIfrm.attr("src", `${filechooserUrl}?path=${val}`);
        } else if (browseFor === "folder") {
          $(e.currentTarget).find(`#${titleId}`).text(selectFolderText);
          chooserIfrm.attr("src", `${pathchooserUrl}?path=${val}`);
        }
      }
    });

    // Confirm button handler
    $(`#${confirmButtonId}`).click((event) => {
      const dialog = $(`#${modalId}`);
      const targetInput = dialog.data('targetinput');
      if (targetInput) {
        $(targetInput).val(dialog.find(`#${pathDisplayId}`).text());
      }
      dialog.modal('hide');
      event.preventDefault();
    });
  }

  /**
   * Update the path chooser display when iframe content changes
   * @param {Object} iframe - The iframe's window object with cwd, submit, isabsolute properties
   * @param {Object} options - Element IDs for updating
   */
  static updateDisplay(iframe, options) {
    const { pathDisplayId, confirmButtonId, pathType0Id, pathType1Id } = options;
    const path_p = $(`#${pathDisplayId}`);
    path_p.text(iframe.cwd);
    path_p.prop("title", iframe.cwd);
    $(`#${confirmButtonId}`).prop("disabled", !iframe.submit);
    $(`#${pathType0Id}`).prop("checked", !iframe.isabsolute);
    $(`#${pathType1Id}`).prop("checked", iframe.isabsolute);
  }
}
