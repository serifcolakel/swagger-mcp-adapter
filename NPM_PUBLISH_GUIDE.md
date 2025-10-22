# Publishing Swagger MCP Adapter to npm

## 🚀 Quick Publish Guide

### Prerequisites

1. **npm Account**: Create one at [npmjs.com](https://www.npmjs.com)
2. **2FA Setup**: Enable 2FA on your npm account for security
3. **Repository**: Ensure your GitHub repo is public and properly configured

### Step 1: Login to npm

```bash
npm login
```

Enter your npm credentials when prompted.

### Step 2: Verify Package Configuration

```bash
# Check package info
npm pack --dry-run

# Verify package contents
npm view swagger-mcp-adapter --json
```

### Step 3: Publish Package

```bash
# For first publication
npm publish

# For updates (patch version)
npm version patch
npm publish

# For minor updates
npm version minor
npm publish

# For major updates
npm version major
npm publish
```

### Step 4: Verify Publication

```bash
# Check if package is published
npm view swagger-mcp-adapter

# Test installation
npm install -g swagger-mcp-adapter
swagger-mcp-adapter --help
```

## 📦 Package Configuration Details

### Files Included in Package:

- `dist/` - Compiled JavaScript and TypeScript definitions
- `README.md` - Package documentation
- `LICENSE` - MIT license
- `package.json` - Package metadata

### Files Excluded:

- `src/` - Source TypeScript files
- `test/` - Test files
- `node_modules/` - Dependencies
- `.env*` - Environment files
- Development configuration files

## 🔧 Usage After Installation

### Global Installation

```bash
npm install -g swagger-mcp-adapter
```

### Usage

```bash
# Start MCP server
swagger-mcp-adapter

# Or use npx
npx swagger-mcp-adapter
```

### Configuration

Create a `.env` file in your project:

```bash
SWAGGER_PATH=https://petstore.swagger.io/v2/swagger.json
BASE_URL=https://petstore.swagger.io/v2
LOG_LEVEL=info
```

## 🏷️ Version Management

### Semantic Versioning

- **Patch** (`0.1.1`): Bug fixes
- **Minor** (`0.2.0`): New features, backward compatible
- **Major** (`1.0.0`): Breaking changes

### Pre-release Versions

```bash
# Alpha release
npm version prerelease --preid=alpha
npm publish --tag alpha

# Beta release
npm version prerelease --preid=beta
npm publish --tag beta
```

## 📊 Package Maintenance

### Update Package Information

```bash
# Update README
npm version patch --message "Update documentation"

# Update dependencies
npm update
npm version patch --message "Update dependencies"
```

### Deprecate Old Versions

```bash
npm deprecate swagger-mcp-adapter@0.1.0 "Use v0.2.0 or higher"
```

### Transfer Ownership

```bash
npm owner add <new-owner> swagger-mcp-adapter
npm owner rm <old-owner> swagger-mcp-adapter
```

## 🔒 Security Best Practices

1. **Enable 2FA** on your npm account
2. **Use scoped packages** for better organization
3. **Regular dependency updates** with `npm audit`
4. **Code signing** with npm's provenance feature
5. **Access tokens** instead of password authentication

## 📈 Promoting Your Package

### npm Package Page

- **Description**: Clear, concise description
- **Keywords**: Relevant search terms
- **Repository**: Link to GitHub
- **Homepage**: Project website/demo
- **Screenshots**: If applicable

### Social Media & Communities

- **GitHub**: Create releases with changelogs
- **LinkedIn**: Share your package launch
- **Twitter/X**: Post about updates
- **Dev Communities**: Reddit, Hacker News, etc.

## 🐛 Troubleshooting

### Common Issues

**403 Forbidden Error:**

```bash
# Package name already taken
npm view <package-name>
# Solution: Choose a different name or use scoped package
```

**Version Already Exists:**

```bash
# Can't publish same version twice
npm version patch  # Increment version
npm publish
```

**Permission Denied:**

```bash
# Not logged in or don't own package
npm login
npm whoami
```

### Testing Before Publish

```bash
# Test package locally
npm pack
tar -tf swagger-mcp-adapter-*.tgz

# Test installation
npm install -g ./swagger-mcp-adapter-*.tgz
swagger-mcp-adapter
```

## 📋 Checklist Before Publishing

- [ ] Package name is available
- [ ] Version is correct
- [ ] README is comprehensive
- [ ] License is included
- [ ] Build is successful
- [ ] Tests pass
- [ ] Dependencies are up to date
- [ ] No sensitive data in package
- [ ] Repository is public
- [ ] npm account has 2FA enabled

## 🎯 Post-Publish Tasks

1. **Update GitHub Repository**

   - Add npm badge to README
   - Update installation instructions
   - Create GitHub release

2. **Share on Social Media**

   - LinkedIn post about the launch
   - Twitter announcement
   - Dev community posts

3. **Monitor and Maintain**
   - Watch for issues
   - Respond to user feedback
   - Plan future updates

## 📞 Support

If you encounter issues:

1. Check [npm documentation](https://docs.npmjs.com)
2. Review [package.json documentation](https://docs.npmjs.com/cli/v9/configuring-npm/package-json)
3. Open issues on [GitHub repository](https://github.com/serifcolakel/swagger-mcp-adapter)

Happy publishing! 🚀
