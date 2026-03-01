# Build the project
bun run build

# Create a new repository using GitHub CLI
gh repo create oracle-racing-game --public --source=. --remote=origin --push

# Enable GitHub Pages (using the 'docs' folder or a branch)
# For simplicity, we'll use a deployment script that pushes 'dist' to a 'gh-pages' branch
git checkout -b gh-pages
git add -f dist
git commit -m "Deploy to GitHub Pages"
git push origin gh-pages --force
git checkout main
