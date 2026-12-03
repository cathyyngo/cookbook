# Recipe site

This is a Jekyll-powered GitHub Pages site with a single-page recipe browser. The recipe index is built from the Markdown files in `md/`; you do not need to update the index when adding a recipe.

## Add a recipe

1. Add a Markdown file to `md/`, using a lowercase, hyphenated filename such as `ginger-cookies.md`.
2. Give it an H1 title, an `## Ingredients` section, and an `## Directions` section.
3. Commit and push to `main`. The Pages workflow rebuilds the site and includes the new recipe automatically.

Search covers recipe titles, ingredients, and directions. Tags are inferred from recipe text using the rules in `_includes/recipe-tags.html`; edit that file to add or change automatic tags. The Halloween tag is assigned to recipes that mention Halloween, candy corn, cake pops, ghosts, or witches.

Recipe cards get a cartoon-style illustration automatically from each recipe's filename; no image files are needed.

## Publish

In the GitHub repository, open **Settings → Pages** and choose **GitHub Actions** as the build and deployment source. The workflow in `.github/workflows/pages.yml` deploys the site after pushes to `main`.

The site uses GitHub Pages' supported Jekyll plugins, with no JavaScript framework or external runtime dependencies.
