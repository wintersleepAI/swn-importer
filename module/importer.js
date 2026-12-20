import { Constants } from './constants.js';
import { ImportDialog } from './import-dialog.js';
import { Options } from './model/options.js';
import { SectorData } from './model/sector-data.js';
import { SectorLoader } from './sector-loader.js';
import { Utils } from './utils.js';

export class Importer {

    /** @type {ImportDialog|null} */
    dialog = null;

    static removeExistingData() {
        if (game.user?.isGM) {
            game.folders?.filter(f => Utils.getIdFlag(f) !== undefined).forEach(f => f.delete());
            game.journal?.filter(j => Utils.getIdFlag(j) !== undefined).forEach(j => j.delete());
            game.scenes?.filter(s => Utils.getIdFlag(s) !== undefined).forEach(s => s.delete());
        }
    }

    openImportDialog() {
        if (!this.dialog || this.dialog.state === foundry.applications.api.ApplicationV2.RENDER_STATES.CLOSED) {
            this.dialog = new ImportDialog(this);
        }
        this.dialog.render({ force: true });
    }

    /**
     * Attach the import button on the scene directory panel
     * @param sceneDirectory The SceneDirectory application
     * @param html The rendered HTMLElement of the SceneDirectory
     */
    initUI(sceneDirectory, html) {
        if (!game.user?.isGM) return;
        const element = html instanceof HTMLElement ? html : (html?.[0] ?? sceneDirectory?.element);
        const actions = element?.querySelector('.header-actions');
        if (!actions || actions.querySelector('#swn-import-button')) return;

        const button = document.createElement('button');
        button.type = 'button';
        button.id = 'swn-import-button';
        button.title = Utils.getLabel("IMPORT-BUTTON-TOOLTIP");
        button.innerHTML = `<i class="fas fa-cloud-download-alt" inert></i> <span>${Utils.getLabel("IMPORT-BUTTON-NAME")}</span>`;
        button.addEventListener('click', event => {
            event.preventDefault();
            this.openImportDialog();
        });
        actions.append(button);
    }

    /**
     * Imports a sector file into Foundry, creating journals and a scene and showing a result dialog
     * @param source The sector file (File/Blob) or a URL to fetch it from
     * @param options The import options
     */
    async importFile(source, options) {
        const start = new Date();

        if (!game.user?.isGM) return;

        const { DialogV2 } = foundry.applications.api;
        const ok = { label: Utils.getLabel("ACCEPT-BUTTON"), icon: 'fas fa-check' };

        try {
            const importedData = (source instanceof Blob)
                ? JSON.parse(await source.text())
                : await (await fetch(source)).json();

            const loader = new SectorLoader(importedData, options);
            const result = await loader.import();

            let journals = 0;
            result.nodeMap.forEach(node => {
                if (node.journal) {
                    journals++;
                }
            });

            const name = result.root.entity.name;
            const time = (new Date()).getTime() - start.getTime();

            await DialogV2.prompt({
                window: { title: Utils.getLabel("RESULT-DIALOG-TITLE") },
                content: `<p>${Utils.formatLabel("RESULT-DIALOG-CONTENT", { sectorName: name, journals, time })}</p>`,
                ok
            });
        } catch (e) {
            console.error(e);
            await DialogV2.prompt({
                window: { title: Utils.getLabel("RESULT-DIALOG-TITLE") },
                content: `<p>${foundry.utils.escapeHTML(String(e))}</p>`,
                ok
            });
        }
    }

    /**
     * Register the handlebars partials
     */
    async registerPartials() {
        const partials = Object.fromEntries(Constants.PARTIALS.map(t => [t, Utils.getTemplatePath(t + ".html")]));
        await foundry.applications.handlebars.loadTemplates(partials);
    }
}
