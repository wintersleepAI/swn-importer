import { Importer } from './module/importer.js';
// import { Options } from './module/model/options';

let swnImporter;

Hooks.once("init", async () => {
    swnImporter = new Importer();
});

Hooks.once("ready", async () => {
    swnImporter.registerPartials();
    
    // Importer.removeExistingData();
    // swnImporter.importFile('/modules/swn-importer/test-alpha.json', new Options());
    // swnImporter.openImportDialog();
});

Hooks.on("renderSceneDirectory", (app, html) => {
    swnImporter?.initUI(app, html);
});
