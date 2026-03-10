#!/bin/bash

# TV Channel Logo Downloader - Alternative Sources
# Downloads logos for French TV channels using multiple reliable sources

set -e

# Directory where logos will be saved
LOGO_DIR="/workspaces/ai-generated-media-hub/public/content/media/tvchannels"

echo "🚀 Starting TV channel logo download (Alternative Method)..."
echo "📁 Saving logos to: $LOGO_DIR"

# Create directory if it doesn't exist
mkdir -p "$LOGO_DIR"

# Function to download and convert logo
download_logo() {
    local channel_name="$1"
    local filename="$2"
    local url1="$3"
    local url2="$4"
    local url3="$5"
    
    echo "🔍 Downloading $channel_name logo..."
    
    # Try each URL in sequence
    for url in "$url1" "$url2" "$url3"; do
        if [ -n "$url" ]; then
            echo "   Trying: $(echo "$url" | cut -c1-60)..."
            if curl -L -f --max-time 30 \
               --user-agent "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36" \
               --header "Accept: image/*,*/*;q=0.8" \
               --header "Accept-Language: en-US,en;q=0.5" \
               "$url" -o "$LOGO_DIR/$filename" 2>/dev/null; then
                
                # Check if file is valid and not too small
                if [ -f "$LOGO_DIR/$filename" ] && [ $(stat -f%z "$LOGO_DIR/$filename" 2>/dev/null || stat -c%s "$LOGO_DIR/$filename" 2>/dev/null || echo 0) -gt 1000 ]; then
                    echo "✅ Successfully downloaded $filename"
                    return 0
                else
                    echo "   File too small or invalid, trying next URL..."
                    rm -f "$LOGO_DIR/$filename"
                fi
            else
                echo "   URL failed, trying next..."
            fi
        fi
    done
    
    echo "❌ Failed to download $filename from all sources"
    return 1
}

# Download logos using various sources
# Format: channel_name filename url1 url2 url3

download_logo "TF1" "tf1.png" \
    "https://static.wikia.nocookie.net/logopedia/images/d/da/TF1_logo_2013.svg/revision/latest?cb=20130909180230&format=original" \
    "https://www.tf1.fr/assets/img/tf1_logo.png" \
    "https://upload.wikimedia.org/wikipedia/commons/d/da/TF1_logo_2013.svg"

download_logo "France 2" "france2.png" \
    "https://static.wikia.nocookie.net/logopedia/images/8/89/France_2_2018.svg/revision/latest?cb=20180115172854&format=original" \
    "https://www.france.tv/assets/img/logos/france2.png" \
    "https://upload.wikimedia.org/wikipedia/commons/8/89/France_2_2018.svg"

download_logo "France 3" "france3.png" \
    "https://static.wikia.nocookie.net/logopedia/images/3/3e/France_3_2018.svg/revision/latest?cb=20180115172914&format=original" \
    "https://www.france.tv/assets/img/logos/france3.png" \
    "https://upload.wikimedia.org/wikipedia/commons/3/3e/France_3_2018.svg"

download_logo "Canal+" "canal.png" \
    "https://static.wikia.nocookie.net/logopedia/images/1/1a/Canal%2B_logo_2013.svg/revision/latest?cb=20131001161636&format=original" \
    "https://www.canalplus.com/assets/img/canal-plus-logo.png" \
    "https://upload.wikimedia.org/wikipedia/commons/1/1a/Canal%2B_logo_2013.svg"

download_logo "France 4" "france4.png" \
    "https://static.wikia.nocookie.net/logopedia/images/8/8b/France_4_2018.svg/revision/latest?cb=20180115172922&format=original" \
    "https://www.france.tv/assets/img/logos/france4.png" \
    "https://upload.wikimedia.org/wikipedia/commons/8/8b/France_4_2018.svg"

download_logo "France 5" "france5.png" \
    "https://static.wikia.nocookie.net/logopedia/images/3/3c/France_5_2018.svg/revision/latest?cb=20180115172930&format=original" \
    "https://www.france.tv/assets/img/logos/france5.png" \
    "https://upload.wikimedia.org/wikipedia/commons/3/3c/France_5_2018.svg"

download_logo "M6" "m6.png" \
    "https://static.wikia.nocookie.net/logopedia/images/1/12/M6_logo_2009.svg/revision/latest?cb=20160119150959&format=original" \
    "https://www.6play.fr/assets/img/logos/m6.png" \
    "https://upload.wikimedia.org/wikipedia/commons/1/12/M6_logo_2009.svg"

download_logo "Gulli" "gulli.png" \
    "https://static.wikia.nocookie.net/logopedia/images/9/9c/Gulli_logo_2019.svg/revision/latest?cb=20190901152756&format=original" \
    "https://replay.gulli.fr/assets/img/gulli-logo.png" \
    "https://upload.wikimedia.org/wikipedia/commons/9/9c/Gulli_logo_2019.svg"

download_logo "BFM TV" "bfmtv.png" \
    "https://static.wikia.nocookie.net/logopedia/images/f/fd/BFM_TV_logo_2016.svg/revision/latest?cb=20160314130259&format=original" \
    "https://www.bfmtv.com/assets/img/bfmtv-logo.png" \
    "https://upload.wikimedia.org/wikipedia/commons/f/fd/BFM_TV_logo_2016.svg"

download_logo "CNews" "cnews.png" \
    "https://static.wikia.nocookie.net/logopedia/images/8/8f/CNews_logo_2017.svg/revision/latest?cb=20170227103204&format=original" \
    "https://www.cnews.fr/assets/img/cnews-logo.png" \
    "https://upload.wikimedia.org/wikipedia/commons/8/8f/CNews_logo_2017.svg"

download_logo "Franceinfo" "franceinfo.png" \
    "https://static.wikia.nocookie.net/logopedia/images/5/59/Franceinfo_logo_2016.svg/revision/latest?cb=20160831162611&format=original" \
    "https://www.francetvinfo.fr/assets/img/franceinfo-logo.png" \
    "https://upload.wikimedia.org/wikipedia/commons/5/59/Franceinfo_logo_2016.svg"

download_logo "LCI" "lci.png" \
    "https://static.wikia.nocookie.net/logopedia/images/b/b9/LCI_logo_2016.svg/revision/latest?cb=20160301093435&format=original" \
    "https://www.lci.fr/assets/img/lci-logo.png" \
    "https://upload.wikimedia.org/wikipedia/commons/b/b9/LCI_logo_2016.svg"

download_logo "TF1 Séries Films" "tf1seriesfilms.png" \
    "https://static.wikia.nocookie.net/logopedia/images/b/be/TF1_S%C3%A9ries_Films_logo_2018.svg/revision/latest?cb=20180115172948&format=original" \
    "https://www.tf1.fr/assets/img/tf1sf-logo.png" \
    "https://upload.wikimedia.org/wikipedia/commons/b/be/TF1_S%C3%A9ries_Films_logo_2018.svg"

download_logo "TFX" "tfx.png" \
    "https://static.wikia.nocookie.net/logopedia/images/4/4a/TFX_logo_2018.svg/revision/latest?cb=20180115172955&format=original" \
    "https://www.tf1.fr/assets/img/tfx-logo.png" \
    "https://upload.wikimedia.org/wikipedia/commons/4/4a/TFX_logo_2018.svg"

download_logo "TMC" "tmc.png" \
    "https://static.wikia.nocookie.net/logopedia/images/6/68/TMC_logo_2016.svg/revision/latest?cb=20160301093511&format=original" \
    "https://www.tf1.fr/assets/img/tmc-logo.png" \
    "https://upload.wikimedia.org/wikipedia/commons/6/68/TMC_logo_2016.svg"

# If SVG files were downloaded, try to convert them to PNG using available tools
echo ""
echo "🔄 Converting SVG files to PNG if needed..."

for file in "$LOGO_DIR"/*.svg; do
    if [ -f "$file" ]; then
        base_name=$(basename "$file" .svg)
        png_name="$base_name.png"
        echo "Converting $base_name.svg to $png_name..."
        
        # Try different conversion methods
        if command -v convert >/dev/null 2>&1; then
            convert "$file" -background transparent -resize 200x200 "$LOGO_DIR/$png_name" && rm "$file"
        elif command -v rsvg-convert >/dev/null 2>&1; then
            rsvg-convert -h 200 "$file" -o "$LOGO_DIR/$png_name" && rm "$file"
        elif command -v inkscape >/dev/null 2>&1; then
            inkscape --export-png="$LOGO_DIR/$png_name" --export-height=200 "$file" && rm "$file"
        else
            echo "⚠️  No SVG converter found. Keeping SVG file."
        fi
    fi
done

echo ""
echo "📊 Download Summary:"
echo "=================="

# Check results
success_count=0
fail_count=0

for file in tf1.png france2.png france3.png canal.png france4.png france5.png m6.png gulli.png bfmtv.png cnews.png franceinfo.png lci.png tf1seriesfilms.png tfx.png tmc.png; do
    if [ -f "$LOGO_DIR/$file" ]; then
        size=$(ls -lh "$LOGO_DIR/$file" | awk '{print $5}')
        echo "✅ $file ($size)"
        ((success_count++))
    else
        echo "❌ $file (missing)"
        ((fail_count++))
    fi
done

echo ""
echo "📈 Results: $success_count successful, $fail_count failed"
echo ""
echo "🎉 Logo download process complete!"