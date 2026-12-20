# Sample Scope

See how a sampled sine wave can look like a different frequency. Compare the input, its samples and the folded signal.

**[Download ZIP](https://github.com/Gopalrathod93/sample-scope/archive/refs/heads/main.zip)** · Extract the folder and open **`index.html`** in a modern browser. All calculations run locally. No account, server or package install is needed.

## Try the example

Set the input to 900 Hz and sample at 1,000 Hz. The dots also fit a 100 Hz wave. Raise the sample rate to 2,400 Hz and compare.

Edit the inputs to recalculate. Use **Reset example** to restore the defaults. Save changes before closing the tab. The export button downloads the current result.

## How it works

Subtract the nearest whole multiple of the sampling rate to get the signed alias. Negative frequency reverses the sine phase direction. The display spans 12 sample periods and uses ideal point samples. At exactly half the sample rate the observed amplitude depends on phase.

## Development

- `core.js` contains the calculation logic without browser dependencies.
- `app.js` handles input, rendering and export. The page loads both scripts directly.
- Run `node --test test.cjs` with Node.js 20 or newer to check the calculation examples and edge cases.

Built with AI assistance. [Explore the full collection](https://github.com/Gopalrathod93#projects).
