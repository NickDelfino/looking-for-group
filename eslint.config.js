export default [{
  files: ['src/**/*.js', 'test/**/*.js'],
  languageOptions: { ecmaVersion: 'latest', sourceType: 'module' },
  rules: { 'no-unreachable': 'error', 'no-dupe-keys': 'error', 'no-duplicate-case': 'error' }
}];
