# GitHub Repository Setup Instructions

## Step 1: Create a GitHub Repository
1. Go to https://github.com/new
2. Enter repository name: `QuestionsCraft`
3. Description: "Secure Questions API with AI-powered content moderation"
4. Choose **Public** or **Private** as needed
5. **DO NOT** initialize with README, .gitignore, or license (we already have them)
6. Click "Create repository"

## Step 2: Get Your Repository URL
After creation, you'll see a page with commands. Copy the repository URL:
- HTTPS: `https://github.com/YOUR_USERNAME/QuestionsCraft.git`
- SSH: `git@github.com:YOUR_USERNAME/QuestionsCraft.git`

## Step 3: Connect Local Repository to GitHub
Run these commands in your terminal (in the QuestionsCraft directory):

```bash
cd "C:/Users/LotbP/OneDrive/Desktop/QuestionsCraft"

# Add the remote repository (replace with your URL)
git remote add origin https://github.com/YOUR_USERNAME/QuestionsCraft.git

# Push to GitHub
git branch -M main
git push -u origin main
```

## Step 4: Verify the Push
1. Visit your GitHub repository: `https://github.com/YOUR_USERNAME/QuestionsCraft`
2. You should see all the files including:
   - `server.js` - Main server configuration
   - `src/` - Source code directory
   - `README.md` - Project documentation
   - `PLATFORM_IMPROVEMENTS.md` - Comprehensive improvement plan
   - `package.json` - Dependencies

## Step 5: Set Up GitHub Pages (Optional)
To create a public link for the documentation:

1. Go to your repository on GitHub
2. Click **Settings** → **Pages**
3. Under "Source", select **main branch** and **/ (root)** folder
4. Click **Save**
5. Wait a few minutes, then visit: `https://YOUR_USERNAME.github.io/QuestionsCraft/`

## Public Links You'll Get:
1. **Repository**: `https://github.com/YOUR_USERNAME/QuestionsCraft`
2. **Raw README**: `https://raw.githubusercontent.com/YOUR_USERNAME/QuestionsCraft/main/README.md`
3. **Raw Improvement Plan**: `https://raw.githubusercontent.com/YOUR_USERNAME/QuestionsCraft/main/PLATFORM_IMPROVEMENTS.md`
4. **GitHub Pages** (if enabled): `https://YOUR_USERNAME.github.io/QuestionsCraft/`

## Alternative: Using GitHub CLI
If you have GitHub CLI installed:

```bash
# Login to GitHub
gh auth login

# Create repository from current directory
gh repo create QuestionsCraft --public --source=. --remote=origin --push
```

## Files Included in Repository:
- `server.js` - Enhanced server with request logging and security
- `src/routes/api.js` - API routes with health endpoint
- `src/middleware/security.js` - Security middleware with request tracing
- `package.json` - Dependencies including uuid and nodemon
- `README.md` - Comprehensive documentation
- `PLATFORM_IMPROVEMENTS.md` - Detailed improvement roadmap
- `.env.example` - Environment variables template
- `.gitignore` - Git ignore rules

## Next Steps After Repository Creation:
1. Add collaborators if needed
2. Set up GitHub Actions for CI/CD
3. Configure branch protection rules
4. Add issues and project boards for tracking improvements
5. Consider adding a LICENSE file (MIT recommended)

## Troubleshooting:
- **Authentication failed**: Use personal access token instead of password
- **Repository already exists**: Change repository name or delete existing one
- **Push rejected**: Run `git pull --rebase origin main` first if repository was initialized with files