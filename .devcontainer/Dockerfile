# .devcontainer/Dockerfile
FROM mcr.microsoft.com/devcontainers/python:3.12


# Install additional tools
RUN apt-get update && apt-get install -y \
    dnsutils \
    && rm -rf /var/lib/apt/lists/*
# Install uv
# RUN curl -LsSf https://astral.sh/uv/install.sh | sh
# Install Azure CLI
RUN curl -sL https://aka.ms/InstallAzureCLIDeb | bash
# Install Bicep CLI
RUN az bicep install
# Verify installations
RUN az --version && az bicep version 
# Install specify-cli using uv
# RUN uv tool install specify-cli --from git+https://github.com/github/spec-kit.git
# Set working directory
RUN curl -fsSL https://deb.nodesource.com/setup_lts.x | sudo -E bash -
RUN apt-get update && apt-get install -y \
    nodejs \
    && rm -rf /var/lib/apt/lists/*    
WORKDIR /workspace