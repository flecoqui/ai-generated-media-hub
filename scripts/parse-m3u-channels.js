const fs = require('fs');
const path = require('path');

/**
 * Parse M3U playlist file and extract channel information
 * @param {string} m3uFilePath - Path to the M3U file
 * @returns {Array} Array of channel objects
 */
function parseM3UFile(m3uFilePath) {
    const content = fs.readFileSync(m3uFilePath, 'utf8');
    const lines = content.split('\n').map(line => line.trim()).filter(line => line);
    
    const channels = [];
    let currentChannelInfo = null;
    
    for (let i = 0; i < lines.length; i++) {
        const line = lines[i];
        
        // Skip the header
        if (line === '#EXTM3U') {
            continue;
        }
        
        // Parse EXTINF line (channel metadata)
        if (line.startsWith('#EXTINF:')) {
            const match = line.match(/#EXTINF:[^,]*,(.+)$/);
            if (match) {
                const channelName = match[1].trim();
                currentChannelInfo = {
                    name: cleanChannelName(channelName),
                    originalName: channelName
                };
            }
        }
        // Parse URL line
        else if (line.startsWith('http') && currentChannelInfo) {
            const url = line.trim();
            const streamType = getStreamType(url);
            
            // Create channel object
            const channel = {
                type: 'tvchannel',
                title: currentChannelInfo.name,
                description: generateDescription(currentChannelInfo.name),
                url: url,
                imageUrl: generateLogoUrl(currentChannelInfo.name),
                streamType: streamType
            };
            
            // Check if this is a duplicate of an existing channel (same name but different stream)
            const existingChannel = channels.find(ch => ch.title === channel.title);
            if (!existingChannel) {
                channels.push(channel);
            } else {
                // If we find a duplicate, prefer HLS over DASH if available
                if (streamType === 'hls' && existingChannel.streamType === 'dash') {
                    existingChannel.url = url;
                    existingChannel.streamType = streamType;
                }
            }
            
            currentChannelInfo = null; // Reset for next channel
        }
    }
    
    return channels;
}

/**
 * Clean channel name by removing quality indicators and extra info
 * @param {string} name - Raw channel name from M3U
 * @returns {string} Cleaned channel name
 */
function cleanChannelName(name) {
    // Remove quality indicators like (720p), (1080p), HD, [Geo-blocked], etc.
    return name
        .replace(/\s*\([\dp]+\)\s*/gi, '') // Remove (720p), (1080p), etc.
        .replace(/\s*\[.*?\]\s*/g, '') // Remove [Geo-blocked], [Not 24/7], etc.
        .replace(/\s*HD\s*/gi, '') // Remove HD
        .replace(/\s*SD\s*/gi, '') // Remove SD
        .replace(/\s+/g, ' ') // Normalize whitespace
        .trim();
}

/**
 * Determine stream type from URL
 * @param {string} url - Stream URL
 * @returns {string} Stream type ('hls' or 'dash')
 */
function getStreamType(url) {
    if (url.includes('.m3u8') || url.includes('HLS')) {
        return 'hls';
    } else if (url.includes('.mpd') || url.includes('dash')) {
        return 'dash';
    }
    return 'hls'; // Default to HLS
}

/**
 * Generate description based on channel name
 * @param {string} channelName - Channel name
 * @returns {string} Description
 */
function generateDescription(channelName) {
    const descriptions = {
        'TF1': 'Leading French television network',
        'France 2': 'French public television service',
        'France 3': 'French regional public television',
        'France 4': 'French digital television channel',
        'France 5': 'French public educational television',
        'Canal+': 'Premium French television channel',
        'M6': 'French commercial television network',
        'Arte': 'European cultural television network',
        'Gulli': 'French children\'s television channel',
        'BFM TV': 'French news television channel',
        'CNews': 'French news and talk television channel',
        'Franceinfo': 'French public news television channel',
        'TV5Monde': 'French international television network',
        'France 24': 'French international news television channel',
        'France 24 English': 'France 24 in English',
        'France 24 French': 'France 24 in French',
        'LCI': 'French news television channel',
        'LCP': 'French parliamentary television channel',
        'Le Figaro': 'French news television channel',
        '6ter': 'French digital television channel',
        'TF1 Series Films': 'French television channel for series and films',
        'TFX': 'French general entertainment television channel',
        'TMC': 'French television channel',
        'C Star': 'French entertainment television channel',
        'RMC Decouverte': 'French documentary television channel',
        'RMC Life': 'French lifestyle television channel',
        'RMC Story': 'French television channel',
        'AB1': 'French entertainment television channel',
        'ADN TV+': 'French animation television channel',
        'Africa 24': 'African news television channel',
        'Africa 24 Sport': 'African sports television channel',
        'Africanews French': 'African news in French',
        'Animaux': 'French animal documentary channel',
        'BFM Business': 'French business news channel',
        'Canal J': 'French children\'s television channel',
        'Equidia': 'French horse racing television channel',
        'Euronews French': 'European news in French',
        'FashionTV Europe': 'Fashion and lifestyle television',
        'Game One': 'French video game television channel',
        'KTO': 'French Catholic television channel',
        'L\'Equipe': 'French sports television channel',
        'Mezzo': 'Classical music television channel',
        'MTV': 'Music television channel',
        'Paramount Channel': 'Entertainment television channel',
        'Planete+': 'French documentary television channel',
        'Sport En France': 'French sports television channel',
        'Trek': 'Travel and adventure television channel'
    };
    
    return descriptions[channelName] || `${channelName} television channel`;
}

/**
 * Generate logo URL based on channel name
 * @param {string} channelName - Channel name
 * @returns {string} Logo URL
 */
function generateLogoUrl(channelName) {
    // Convert channel name to a filename-friendly format
    const filename = channelName
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-') // Replace non-alphanumeric with hyphens
        .replace(/^-+|-+$/g, '') // Remove leading/trailing hyphens
        .replace(/-+/g, '-'); // Collapse multiple hyphens
    
    // For well-known channels, we can provide specific logos
    const knownLogos = {
        'tf1': '/content/media/tvchannels/tf1.png',
        'france-2': '/content/media/tvchannels/france2.png',
        'france-3': '/content/media/tvchannels/france3.png',
        'france-4': '/content/media/tvchannels/france4.png',
        'france-5': '/content/media/tvchannels/france5.png',
        'canal': '/content/media/tvchannels/canal.png',
        'm6': '/content/media/tvchannels/m6.png',
        'arte': '/content/media/tvchannels/arte.png',
        'gulli': '/content/media/tvchannels/gulli.png',
        'bfm-tv': '/content/media/tvchannels/bfmtv.png',
        'cnews': '/content/media/tvchannels/cnews.png',
        'franceinfo': '/content/media/tvchannels/franceinfo.png',
        'france-24': '/content/media/tvchannels/france24.png',
        'lci': '/content/media/tvchannels/lci.png',
        'l-equipe': '/content/media/tvchannels/lequipe.png',
        'tmc': '/content/media/tvchannels/tmc.png',
        'tf1-series-films': '/content/media/tvchannels/tf1seriesfilms.png',
        'tfx': '/content/media/tvchannels/tfx.png'
    };
    
    return knownLogos[filename] || '/content/images/tvchannels.svg';
}

/**
 * Generate the content.json file
 * @param {Array} channels - Array of channel objects
 * @param {string} outputPath - Output file path
 */
function generateContentJson(channels, outputPath) {
    const contentJson = {
        contentTitle: "Live TV Channels",
        contentImage: "/content/images/tvchannels.svg",
        mediaItemList: channels
    };
    
    fs.writeFileSync(outputPath, JSON.stringify(contentJson, null, 2));
    console.log(`Generated content.json with ${channels.length} channels`);
}

// Main execution
function main() {
    const m3uPath = path.join(__dirname, '..', 'content', 'media', 'tvchannels', 'main.m3u');
    const outputPath = path.join(__dirname, '..', 'public', 'content', 'tvchannels', 'content.json');
    
    console.log('Parsing M3U file:', m3uPath);
    
    try {
        const channels = parseM3UFile(m3uPath);
        console.log(`Parsed ${channels.length} unique channels from M3U file`);
        
        // Log the channels for review
        channels.forEach((channel, index) => {
            console.log(`${index + 1}. ${channel.title} (${channel.streamType}) - ${channel.url}`);
        });
        
        generateContentJson(channels, outputPath);
        console.log('Successfully updated content.json');
        
    } catch (error) {
        console.error('Error processing M3U file:', error.message);
        process.exit(1);
    }
}

// Run the script if called directly
if (require.main === module) {
    main();
}

module.exports = { parseM3UFile, generateContentJson };