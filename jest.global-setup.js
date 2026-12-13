// Jest's sandboxed process.env is a copy, so native libvips never sees FONTCONFIG_FILE set inside a test.
// Setting it here (real process) lets Sharp render the bundled badge fonts in tests.
module.exports = async () => {
  require('./libs/sharp-fonts')
}
