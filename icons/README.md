# Icon Generation

To generate the PNG icons needed for the Chrome extension:

## Option 1: Using the HTML Generator
1. Open `generate-pngs.html` in a web browser
2. Click the buttons to download icon16.png, icon48.png, and icon128.png
3. Save the files in this `icons/` directory

## Option 2: Using ImageMagick (if installed)
```bash
# Convert SVG to PNG at different sizes
convert -background none icon.svg -resize 16x16 icon16.png
convert -background none icon.svg -resize 48x48 icon48.png
convert -background none icon.svg -resize 128x128 icon128.png
```

## Option 3: Use Any SVG to PNG Converter
- Use an online converter or design tool
- Export `icon.svg` at 16x16, 48x48, and 128x128 pixels
- Name them icon16.png, icon48.png, and icon128.png

The extension requires these three PNG files to work properly.
