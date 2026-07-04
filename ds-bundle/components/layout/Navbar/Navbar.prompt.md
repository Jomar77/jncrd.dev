Navbar from jncrd-dev. Use via `window.JncrdDev.Navbar` (bundle loaded from the root `_ds_bundle.js`). Wrap the tree in `<ChakraProvider>` (full provider chain in README.md — components read theme/i18n from that context).

## Examples

### FixedTop

```jsx
() => (
  <div style={{ position: 'relative', height: 240, background: 'var(--surface-dark)' }}>
    <Navbar />
  </div>
)
```
