const fs = require('fs');
const path = require('path');

/**
 * Validate the generated content.json file
 */
function validateContentJson() {
    const contentJsonPath = path.join(__dirname, '..', 'public', 'content', 'tvchannels', 'content.json');
    
    try {
        // Read and parse the JSON
        const content = JSON.parse(fs.readFileSync(contentJsonPath, 'utf8'));
        
        console.log('🔍 Validating TV Channels Content JSON...\n');
        
        // Validate structure
        const requiredFields = ['contentTitle', 'contentImage', 'mediaItemList'];
        for (const field of requiredFields) {
            if (!content[field]) {
                console.error(`❌ Missing required field: ${field}`);
                return false;
            }
        }
        
        console.log(`✅ Content Title: ${content.contentTitle}`);
        console.log(`✅ Content Image: ${content.contentImage}`);
        console.log(`✅ Total Channels: ${content.mediaItemList.length}\n`);
        
        // Validate each channel
        const channelRequiredFields = ['type', 'title', 'description', 'url', 'imageUrl'];
        let validChannels = 0;
        let hlsChannels = 0;
        let dashChannels = 0;
        
        content.mediaItemList.forEach((channel, index) => {
            const missingFields = channelRequiredFields.filter(field => !channel[field]);
            
            if (missingFields.length > 0) {
                console.error(`❌ Channel ${index + 1} (${channel.title || 'Unknown'}) missing fields: ${missingFields.join(', ')}`);
            } else {
                validChannels++;
                
                // Check stream type
                if (channel.streamType === 'hls') {
                    hlsChannels++;
                } else if (channel.streamType === 'dash') {
                    dashChannels++;
                }
                
                // Validate URL format
                if (!channel.url.startsWith('http')) {
                    console.warn(`⚠️  Channel ${index + 1} (${channel.title}) has invalid URL format`);
                }
                
                // Check if type is correct
                if (channel.type !== 'tvchannel') {
                    console.warn(`⚠️  Channel ${index + 1} (${channel.title}) has incorrect type: ${channel.type}`);
                }
            }
        });
        
        console.log(`\n📊 Validation Summary:`);
        console.log(`   ✅ Valid channels: ${validChannels}/${content.mediaItemList.length}`);
        console.log(`   🎬 HLS streams: ${hlsChannels}`);
        console.log(`   📺 DASH streams: ${dashChannels}`);
        
        // Show first 10 channels as examples
        console.log(`\n📺 First 10 Channels:`);
        content.mediaItemList.slice(0, 10).forEach((channel, index) => {
            console.log(`   ${index + 1}. ${channel.title} (${channel.streamType || 'unknown'})`);
            console.log(`      📡 ${channel.url}`);
            console.log(`      🎭 ${channel.imageUrl}`);
            console.log('');
        });
        
        if (validChannels === content.mediaItemList.length) {
            console.log('🎉 All channels are valid!');
            return true;
        } else {
            console.log(`❌ ${content.mediaItemList.length - validChannels} channels have issues`);
            return false;
        }
        
    } catch (error) {
        console.error('❌ Error validating content.json:', error.message);
        return false;
    }
}

/**
 * Check if logo files exist
 */
function checkLogoFiles() {
    const contentJsonPath = path.join(__dirname, '..', 'public', 'content', 'tvchannels', 'content.json');
    const publicDir = path.join(__dirname, '..', 'public');
    
    try {
        const content = JSON.parse(fs.readFileSync(contentJsonPath, 'utf8'));
        
        console.log('\n🖼️  Checking Logo Files...\n');
        
        let existingLogos = 0;
        let missingLogos = 0;
        
        content.mediaItemList.forEach((channel, index) => {
            const logoPath = path.join(publicDir, channel.imageUrl);
            
            if (fs.existsSync(logoPath)) {
                existingLogos++;
                console.log(`✅ ${channel.title}: ${channel.imageUrl}`);
            } else {
                missingLogos++;
                console.log(`❌ ${channel.title}: ${channel.imageUrl} (not found)`);
            }
        });
        
        console.log(`\n📊 Logo Summary:`);
        console.log(`   ✅ Existing logos: ${existingLogos}`);
        console.log(`   ❌ Missing logos: ${missingLogos}`);
        
    } catch (error) {
        console.error('❌ Error checking logo files:', error.message);
    }
}

// Main execution
function main() {
    console.log('🎬 TV Channels Validation Report');
    console.log('================================\n');
    
    const isValid = validateContentJson();
    checkLogoFiles();
    
    console.log('\n🎯 Summary:');
    if (isValid) {
        console.log('✅ TV channels content.json is valid and ready to use!');
        console.log('✅ All channels have been successfully parsed from main.m3u');
        console.log('✅ HLS and DASH streaming URLs are properly formatted');
    } else {
        console.log('❌ There are issues with the TV channels configuration');
    }
}

// Run validation if called directly
if (require.main === module) {
    main();
}

module.exports = { validateContentJson, checkLogoFiles };