#!/bin/bash

# TV Channel Logo Downloader
# Downloads official logos for French TV channels

set -e

# Directory where logos will be saved
LOGO_DIR="/workspaces/ai-generated-media-hub/public/content/media/tvchannels"

echo "🚀 Starting TV channel logo download..."
echo "📁 Saving logos to: $LOGO_DIR"

# Create directory if it doesn't exist
mkdir -p "$LOGO_DIR"

# Function to download and process logo
download_logo() {
    local channel_name="$1"
    local filename="$2"
    local url="$3"
    local fallback_url="$4"
    
    echo "🔍 Downloading $channel_name logo..."
    
    # Try primary URL first
    if curl -L -f --max-time 30 --user-agent "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36" \
       "$url" -o "$LOGO_DIR/$filename" 2>/dev/null; then
        echo "✅ Successfully downloaded $filename from primary source"
        return 0
    fi
    
    # Try fallback URL if provided
    if [ -n "$fallback_url" ]; then
        echo "🔄 Trying fallback URL for $channel_name..."
        if curl -L -f --max-time 30 --user-agent "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36" \
           "$fallback_url" -o "$LOGO_DIR/$filename" 2>/dev/null; then
            echo "✅ Successfully downloaded $filename from fallback source"
            return 0
        fi
    fi
    
    echo "❌ Failed to download $filename"
    return 1
}

# Download each missing logo
# Using official sources and high-quality logo repositories

download_logo "TF1" "tf1.png" \
    "https://upload.wikimedia.org/wikipedia/commons/thumb/d/da/TF1_logo_2013.svg/512px-TF1_logo_2013.svg.png" \
    "https://logos-world.net/wp-content/uploads/2020/06/TF1-Logo.png"

download_logo "France 2" "france2.png" \
    "https://upload.wikimedia.org/wikipedia/commons/thumb/8/89/France_2_2018.svg/512px-France_2_2018.svg.png" \
    "https://logos-world.net/wp-content/uploads/2020/06/France-2-Logo.png"

download_logo "France 3" "france3.png" \
    "https://upload.wikimedia.org/wikipedia/commons/thumb/3/3e/France_3_2018.svg/512px-France_3_2018.svg.png" \
    "https://logos-world.net/wp-content/uploads/2020/06/France-3-Logo.png"

download_logo "Canal+" "canal.png" \
    "https://upload.wikimedia.org/wikipedia/commons/thumb/1/1a/Canal%2B_logo_2013.svg/512px-Canal%2B_logo_2013.svg.png" \
    "https://logos-world.net/wp-content/uploads/2020/06/Canal-Plus-Logo.png"

download_logo "France 4" "france4.png" \
    "https://upload.wikimedia.org/wikipedia/commons/thumb/8/8b/France_4_2018.svg/512px-France_4_2018.svg.png" \
    "https://logos-world.net/wp-content/uploads/2020/06/France-4-Logo.png"

download_logo "France 5" "france5.png" \
    "https://upload.wikimedia.org/wikipedia/commons/thumb/3/3c/France_5_2018.svg/512px-France_5_2018.svg.png" \
    "https://logos-world.net/wp-content/uploads/2020/06/France-5-Logo.png"

download_logo "M6" "m6.png" \
    "https://upload.wikimedia.org/wikipedia/commons/thumb/1/12/M6_logo_2009.svg/512px-M6_logo_2009.svg.png" \
    "https://logos-world.net/wp-content/uploads/2020/06/M6-Logo.png"

download_logo "Gulli" "gulli.png" \
    "https://upload.wikimedia.org/wikipedia/commons/thumb/9/9c/Gulli_logo_2019.svg/512px-Gulli_logo_2019.svg.png" \
    "https://logos-world.net/wp-content/uploads/2020/06/Gulli-Logo.png"

download_logo "BFM TV" "bfmtv.png" \
    "https://upload.wikimedia.org/wikipedia/commons/thumb/f/fd/BFM_TV_logo_2016.svg/512px-BFM_TV_logo_2016.svg.png" \
    "https://logos-world.net/wp-content/uploads/2020/06/BFM-TV-Logo.png"

download_logo "CNews" "cnews.png" \
    "https://upload.wikimedia.org/wikipedia/commons/thumb/8/8f/CNews_logo_2017.svg/512px-CNews_logo_2017.svg.png" \
    "https://logos-world.net/wp-content/uploads/2020/06/CNews-Logo.png"

download_logo "Franceinfo" "franceinfo.png" \
    "https://upload.wikimedia.org/wikipedia/commons/thumb/5/59/Franceinfo_logo_2016.svg/512px-Franceinfo_logo_2016.svg.png" \
    "https://logos-world.net/wp-content/uploads/2020/06/Franceinfo-Logo.png"

download_logo "LCI" "lci.png" \
    "https://upload.wikimedia.org/wikipedia/commons/thumb/b/b9/LCI_logo_2016.svg/512px-LCI_logo_2016.svg.png" \
    "https://logos-world.net/wp-content/uploads/2020/06/LCI-Logo.png"

download_logo "TF1 Séries Films" "tf1seriesfilms.png" \
    "https://upload.wikimedia.org/wikipedia/commons/thumb/b/be/TF1_S%C3%A9ries_Films_logo_2018.svg/512px-TF1_S%C3%A9ries_Films_logo_2018.svg.png" \
    "https://logos-world.net/wp-content/uploads/2020/06/TF1-Series-Films-Logo.png"

download_logo "TFX" "tfx.png" \
    "https://upload.wikimedia.org/wikipedia/commons/thumb/4/4a/TFX_logo_2018.svg/512px-TFX_logo_2018.svg.png" \
    "https://logos-world.net/wp-content/uploads/2020/06/TFX-Logo.png"

download_logo "TMC" "tmc.png" \
    "https://upload.wikimedia.org/wikipedia/commons/thumb/6/68/TMC_logo_2016.svg/512px-TMC_logo_2016.svg.png" \
    "https://logos-world.net/wp-content/uploads/2020/06/TMC-Logo.png"

echo ""
echo "📊 Download Summary:"
echo "=================="

# Check which files were successfully downloaded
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

if [ $fail_count -gt 0 ]; then
    echo ""
    echo "⚠️  Some logos failed to download. You may need to:"
    echo "   1. Check your internet connection"
    echo "   2. Try running the script again later"
    echo "   3. Manually download missing logos"
fi

echo ""
echo "🎉 Logo download process complete!"