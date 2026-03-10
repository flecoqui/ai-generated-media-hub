# AI Generated Media Hub
## Introduction

This repository contains the source code of a Media Hub hosted in Azure Storage Static Web App. This Application is an AI Generated Media Hub.

The application has been generated using github spec-kit: https://github.com/github/spec-kit  
The following chatper describes all the github spec-kit steps.

## Getting Started

In this repository, you'll find source code, scripts and bicep files to build, deploy and test the AI Generated Media Hub.

This chapter describes how to :

1. Install the pre-requisites including Visual Studio Code, Dev Container
2. Install Specify Client
3. Initialize the project (not required)

This repository contains the following resources :

- A Dev container under '.devcontainer' folder
- The scripts, bicep files and dataset files used to deploy the infrastructure under: ./scripts/deploy

### Installing the pre-requisites

In order to test the solution, you need first an Azure Subscription, you can get further information about Azure Subscription [here](https://azure.microsoft.com/en-us/free).

You also need to install Git client and Visual Studio Code on your machine, below the links.

|[![Windows](./diagrams/windows_logo.png)](https://git-scm.com/download/win) |[![Linux](./diagrams/linux_logo.png)](https://git-scm.com/download/linux)|[![MacOS](./diagrams/macos_logo.png)](https://git-scm.com/download/mac)|
|:---|:---|:---|
| [Git Client for Windows](https://git-scm.com/download/win) | [Git client for Linux](https://git-scm.com/download/linux)| [Git Client for MacOs](https://git-scm.com/download/mac) |
[Visual Studio Code for Windows](https://code.visualstudio.com/Download)  | [Visual Studio Code for Linux](https://code.visualstudio.com/Download)  &nbsp;| [Visual Studio Code for MacOS](https://code.visualstudio.com/Download) &nbsp; &nbsp;|

Once the Git client is installed you can clone the repository on your machine running the following commands:

1. Create a Git directory on your machine

    ```bash
        c:\> mkdir git
        c:\> cd git
        c:\git>
    ```

2. Clone the repository.
    For instance:

    ```bash
        c:\git> git clone  https://github.com/flecoqui_microsoft/ai-generated-media-hub.git
        c:\git> cd ./ai-generated-media-hub
        c:\git\ai-generated-media-hub>
    ```

### Using Dev Container

#### Installing Dev Container pre-requisites

You need to install the following pre-requisite on your machine

1. Install and configure [Docker](https://www.docker.com/get-started) for your operating system.

   - Windows / macOS:

     1. Install [Docker Desktop](https://www.docker.com/products/docker-desktop) for Windows/Mac.

     2. Right-click on the Docker task bar item, select Settings / Preferences and update Resources > File Sharing with any locations your source code is kept. See [tips and tricks](https://code.visualstudio.com/docs/remote/troubleshooting#_container-tips) for troubleshooting.

     3. If you are using WSL 2 on Windows, to enable the [Windows WSL 2 back-end](https://docs.docker.com/docker-for-windows/wsl/): Right-click on the Docker taskbar item and select Settings. Check Use the WSL 2 based engine and verify your distribution is enabled under Resources > WSL Integration.

   - Linux:

     1. Follow the official install [instructions for Docker CE/EE for your distribution](https://docs.docker.com/get-docker/). If you are using Docker Compose, follow the [Docker Compose directions](https://docs.docker.com/compose/install/) as well.

     2. Add your user to the docker group by using a terminal to run: 'sudo usermod -aG docker $USER'

     3. Sign out and back in again so your changes take effect.

2. Ensure [Visual Studio Code](https://code.visualstudio.com/) is already installed.

3. Install the [Remote Development extension pack](https://marketplace.visualstudio.com/items?itemName=ms-vscode-remote.vscode-remote-extensionpack)

#### Using Visual Studio Code and Dev Container

1. Launch Visual Studio Code in the folder where you cloned the 'ps-data-foundation-imv' repository

    ```bash
        c:\git\ai-generated-media-hub> code .
    ```

2. Once Visual Studio Code is launched, you should see the following dialog box:

    ![Visual Studio Code](./diagrams/reopen-in-container.png)

3. Click on the button 'Reopen in Container'
4. Visual Studio Code opens the Dev Container. If it's the first time you open the project in container mode, it first builds the container, it can take several minutes to build the new container.
5. Once the container is loaded, you can open a new terminal (Terminal -> New Terminal).
6. And from the terminal, you have access to the tools installed in the Dev Container like az client,....

    ```bash
        vscode ➜ /workspaces/ai-generated-media-hub (main) $ az login
    ```

#### Installing Specify Client in Dev Container

As the Dev Container is now running, you can install specify-cli in your Dev Container from https://github.com/github/spec-kit.git running the command line below:


    ```bash
        vscode ➜ /workspaces/ai-generated-media-hub (main) $ uv tool install specify-cli --from git+https://github.com/github/spec-kit.git
    ```

#### Initializing the Specify Project in Dev Container

As the Specify client is now installed, you can create a new project using the command line below:

    ```bash
        vscode ➜ /workspaces/ai-generated-media-hub (main) $ specify init --here
    ```
After this step, the subfolder .github, .specify and .vscode will be created under the root folder.


**Note:** This step is not required if you want to reuse the existing folders .github, .specify and .vscode in the origin repository. You can run this command if you want to start a new project following the subsequent steps in the documentation.  


## Using Github spec-kit to create and manage the project.

Using the dev container in VSCode, as the github spec-kit is already installed, you can run the following commands to create the project. As this repository already contains the AI generated source code, you don't need to run the spec-kit commands below to recreate the project.  

For your information, we left in this chapter all the spec-kit commands used to create the project.  


### Select your AI Model

For the current project we did select the AI Model 'GPT-5-Codex (Preview)'

### Establish project principles

```bash
    /speckit.constitution Fill the constitution with the bare minimum requirements for a static web app 
```

### Create the specifications

```bash
    /speckit.specify  I am building a modern media hub web site able to play: 
    - photos supporting jpg and png format
    - audio content supporting mp3,flac and aac format
    - video on demand content supporting mp4 format (H.264 and H.265 codec)
    - radio content from live audio stream on Internet 
    - tv channel content from live video streams on Internet
    From the Home page, the user have access to photos, audios, videos, radios and TV channels through either a top bar menu or burger menu.
    The Web site is based on a tree hierarchy with 5 main folders:
    - photos
    - audios
    - videos
    - radios
    - tvchannels
    Under each main folders, you can have several subfolders
    Under each folder and subfolders there are at least 2 files
    - content.jpg which is the logo associated with the folder it could be a picture (photos), an album art (audios), an artist picture (audios, videos), a video genre (videos)  
    - content.json which is a json file containing the title of the of the current folder (attribute: contentTitle), a link to the content.jpg above (attribute: contentImage), a list of mediaItems available from this folder (attribute: mediaItemList). A media item is defined with the following attributes:
    - type: folder, photo, audio, video, radio, tvchannel
    - title: media title
    - description (optional): media description
    - duration (optional): for audio and video content, 
    - url: https url to the audio content (mp3, flac, aac) or to the photo (png,jpg) or to video (mp4), or to a file content.json file in a folder for folder type. 
    - imageUrl: https url to the logo associated to the content (album art, artist picture for audio, genre image for video, pictures, ...)
    When the application navigate to a subfolder, it opens the file content.json and displays on the page each media item (folder, photos, audios, videos, radios, tvchannels) using the imageUrl if available.
    The folder panel contains the poster (image associated with imageUrl) a button open to navigate to this folder.
    The photo panel contains the poster (image associated with imageUrl if exists or with Url as it's a photo content) a button open to display the photo in full screen. When the photo is displayed in fullscreen, there is a carousel to navigate to next photo in the folder or the previous photo in the folder.
    The audio panel contains the poster (image associated with imageUrl) a button play to play audio content, a button pause to pause audio, a button stop to stop the audio play back, a download button to download audio file. Moreover, a progress bar is displayed while playing the audio, the duration of the audio track is also displayed.
    The video panel contains the poster (image associated with imageUrl) a button play to play video content, a button pause to pause video, a button stop to stop the video play back, a download button to download video file. Moreover, a progress bar is displayed while playing the video, the duration of the video file is also displayed. At least fullscreen button is displayed to switch to fullscreen mode while playing the video.
    The radio panel contains the poster (image associated with imageUrl) a button play to play radio content, a button pause to pause radio, a button stop to stop the radio play back.
    The tvchannel panel contains the poster (image associated with imageUrl) a button play to play tvchannel content, a button pause to pause tvchannel, a button stop to stop the tvchannel play back. At least fullscreen button is displayed to switch to fullscreen mode while playing the tvchannel.
    We will use mock data when running the web site.
    We should have 20 pictures into 5 subfolders, 10 radios, 50 audios organized in the several subfolders with the following hierarchy: artist/album/songs, 50 videos organized in the several subfolders with the following hierarchy: genre/movies, 10 Tv channels.
    You will find sample photo files in the repository under content/media/photos
    You will find sample audio files and albumart files in the repository under content/media/audios
    You will find sample video files and poster files in the repository under content/media/videos
    You will find sample radio urls in the repository in file content/media/radios/radios.txt
    You will find sample radio logo in the repository under content/media/radios/
    You will find sample tvchannels urls in the repository in file content/media/tvchannels/tvchannels.txt
    You will find sample tvchannels logo in the repository under content/media/tvchannels/

    Regarding the user interface, could you check the screenshots of some pages in the repository under content/pages (details below). Use those screenshots to design the UI of the application.

    home.png: Home page
    music-home.png: Music Home page with all the artists 
    music-album-page.png: Music Artist Home Page with all the albums from the sam eartist
    music-track-page.png: Music Home Album page with all the tracks in this album
    music-track-play-page.png: Music track play back page
    photo-home.png: Photo Home page with all the group of photos
    photo-group-photo.png: Photo Group page with all the group of photos
    photo-play.png: Photo play back page
    radio-home.png: Radio home page
    radio-play.png: Radio play back page
    video-home.png: Video home page
    video-play.png: Video play back page

    Moreover, the UI will support only blue buttons on every page.
    For the play back buttons including text like 'Play', 'Watch Live', 'Pause', 'Resume', 'Stop', 'Download', 'Fullscreen', 'Live', use icons instead of text. 
    For the different home page (radio, tv channels, music, photo, video) all the element to navigate to the subpage must have the same size to provide a consistent user experience.

    When the application is ready and tested locally, could you deploy the application on an Azure Storage Account using a az cli script and bicep file.
    The script will support three input parameters: ResourceGroupName, Location and StorageAccountName.

```
### Create a technical implementation plan

```bash
    /speckit.plan I am going to use the latest version of bootstrap and Next.js with static site configuration, no databases - data is embedded in the content of the mock in the content.json files present in each subfolder. The Site is responsive and ready for mobile. 
```

### Break down into tasks

```bash
    /speckit.task break this into tasks
```
After this step, the list of user stories is displayed.

### Execute implementation

```bash
    /specific.implement the tasks for the user story 1
    /specific.implement the tasks for the user story 2
    /specific.implement the tasks for the user story 3
    /specific.implement the tasks for the user story 4
    /specific.implement the tasks for the user story 5
    /specific.implement the tasks for the user story 6
```
### Add Application localization in different languages 

```bash
    /specific.specify could you add a new user story to support the following languages in the application: English, French, German, Italian, Spanish, Portuguese, Chinese traditional, Japanese, Korean, Tamoul, Georgian. In the same user story, could you add the support of the following UI themes: blue, green, grey, orange, purple. When the user will select a theme all the color button will change in the application.
    In the same user story, you will add a settings menu where the user could select the UI theme (blue, green, grey, orange, purple) and select the current language (English, French, German, Italian, Spanish, Portuguese, Chinese traditional, Japanese, Korean, Tamoul, Georgian, Dutch, Swedish).

    /speckit.plan Could you update the plan with the new user story?

    /speckit.tasks Could you create the new tasks associated with the new user story?

    /specific.implement could you implement user story 7 – Global Settings & Localization        
```


## Deploying infrastructure and the application from the Dev Container terminal

Once the code is generated, and the Dev Container is running, you can use the bash file [./scripts/deploy/deploy.sh ](./scripts/deploy/deploy.sh ) to:  

- deploy the Azure Storage   
- build and deploy the application  

Below the list of arguments associated with 'deploy.sh':  

- --resource-group   Sets the resource group where the Azure Storage account will be deployed.  
- --location         Sets the Azure Region where the Azure Storage Account will be deployed.  
- --storage-account  Sets Azure Storage Account name  
- --skip-build       Skip running npm build/export (expects ./out to exist)  
- --skip-media       Skip uploading public/content assets  
- --dry-run          Validate prerequisites and parameters without provisioning or uploads  
- --help, -h         Show this message  

### Connection to Azure

Follow the steps below to establish with your Azure Subscription where you want to deploy your infrastructure.

1. Launch the Azure login process using the command  'az login'.

    ```bash
        vscode ➜ /workspaces/ai-generated-media-hub (main) $ az login
    ```

    After this step the default Azure subscription has been selected. You can still change the Azure subscription, using Azure CLI command below:

    ```bash
        vscode ➜ /workspaces/ai-generated-media-hub (main) $ az account set --subscription <azure-subscription-id>
    ```




### Deploying Infrastructure and Application

Before deploying the application in Azure, you could try to run this application  locally in your dev container.

For instance, you can build the application using the command below:

```bash
    vscode ➜ /workspaces/ai-generated-media-hub (main) $ npm run build
```

You can run the application locally using the command below:

```bash
    vscode ➜ /workspaces/ai-generated-media-hub (main) $ npm run dev
```


Using the command below you can deploy the storage account in a resource group and in a specific Azure Region.
    
```bash
    vscode ➜ /workspaces/ai-generated-media-hub (main) $ ./scripts/deploy/deploy.sh   --resource-group [RESOURCE-GROUP]   --location [AZURE-REGION]   --storage-account [STORAGE-ACCOUNT]
```

After this step, the script will display the Endpoint URL to open the application:

```bash
    Deployment complete!
    --------------------
    Resource Group : [RESOURCE-GROUP] 
    Storage Account: [STORAGE-ACCOUNT]
    Region         : [AZURE-REGION]
    Web Files      : 154
    Media Files    : 88
    Total Uploaded : 242
    Endpoint URL   : https://[STORAGE-ACCOUNT].[DDD].web.core.windows.net/
```

### Removing the resources

1. When your tests are over, you can remove the infrastructure and the application removing the resource group:

    ```bash
        vscode ➜ /workspaces/ai-generated-media-hub (main) $ az group delete  -n [RESOURCE_GROUP_NAME] -y
    ```
