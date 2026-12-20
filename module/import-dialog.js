import { Options } from './model/options.js';
import { Utils } from './utils.js';

const { ApplicationV2, HandlebarsApplicationMixin } = foundry.applications.api;

export class ImportDialog extends HandlebarsApplicationMixin(ApplicationV2) {

    static DEFAULT_OPTIONS = {
        id: 'swn-importer-dialog',
        tag: 'form',
        classes: ['swn-importer-dialog'],
        window: {
            title: 'SWN-IMPORTER.DIALOG-TITLE',
            icon: 'fas fa-cloud-download-alt',
            minimizable: true,
            resizable: true
        },
        position: {
            width: 560,
            height: 720
        },
        form: {
            handler: ImportDialog.#onSubmit,
            closeOnSubmit: false
        }
    };

    static PARTS = {
        form: {
            template: Utils.getTemplatePath("dialog.html"),
            scrollable: ['']
        },
        footer: {
            template: Utils.getTemplatePath("dialog-footer.html")
        }
    };

    constructor(importer, options = {}) {
        super(options);
        this.importer = importer;
    }

    async _prepareContext(options) {
        const context = await super._prepareContext(options);
        return Object.assign(context, new Options());
    }

    /**
     * Handle the form submission: read the selected file and start the import
     * @this {ImportDialog}
     */
    static async #onSubmit(event, form, formData) {
        const file = form.querySelector('#swn-sector-file')?.files?.[0];
        if (!file) {
            ui.notifications.warn(Utils.getLabel("DIALOG-UPLOAD-FILE"));
            return;
        }
        await this.close();
        await this.importer.importFile(file, formData.object);
    }

}
