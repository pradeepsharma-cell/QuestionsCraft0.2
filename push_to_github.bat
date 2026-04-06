@echo off
echo ========================================
echo QuestionsCraft GitHub Push Helper
echo ========================================
echo.
echo This script will help you push the project to GitHub.
echo.
echo Before running:
echo 1. Create a repository at https://github.com/new
echo 2. Name it: QuestionsCraft
echo 3. DO NOT initialize with README, .gitignore, or license
echo.
set /p GITHUB_URL=Enter your GitHub repository URL (e.g., https://github.com/YOUR_USERNAME/QuestionsCraft.git): 
echo.
echo Adding remote repository...
git remote add origin %GITHUB_URL%
if errorlevel 1 (
    echo Error: Could not add remote. It might already exist.
    git remote set-url origin %GITHUB_URL%
    echo Updated existing remote URL.
)
echo.
echo Renaming branch to main...
git branch -M main
echo.
echo Pushing to GitHub...
git push -u origin main
echo.
if errorlevel 1 (
    echo Error: Push failed. Possible reasons:
    echo 1. Authentication required
    echo 2. Repository not empty
    echo 3. Network issues
    echo.
    echo Try running manually:
    echo git push -u origin main
) else (
    echo Success! Your project is now on GitHub.
    echo.
    echo Repository URL: %GITHUB_URL%
    echo.
    echo To update in the future, just run:
    echo git push
)
echo.
pause