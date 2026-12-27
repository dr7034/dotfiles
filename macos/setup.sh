#!/usr/bin/env bash
# macos: system settings for development. Safe to re-run. Some need a log out to apply.
set -uo pipefail
echo "→ macOS settings"
defaults write NSGlobalDomain KeyRepeat -int 2                 # fast key repeat
defaults write NSGlobalDomain InitialKeyRepeat -int 15         # short delay before repeat
defaults write NSGlobalDomain ApplePressAndHoldEnabled -bool false   # repeat instead of accent menu
defaults write NSGlobalDomain AppleShowAllExtensions -bool true
defaults write NSGlobalDomain NSAutomaticSpellingCorrectionEnabled -bool false
defaults write NSGlobalDomain NSAutomaticQuoteSubstitutionEnabled -bool false   # straight quotes
defaults write NSGlobalDomain NSAutomaticDashSubstitutionEnabled -bool false
defaults write com.apple.finder ShowPathbar -bool true
defaults write com.apple.finder FXPreferredViewStyle -string "Nlsv"            # list view
defaults write com.apple.desktopservices DSDontWriteNetworkStores -bool true   # no .DS_Store on shares
defaults write com.apple.dock autohide -bool true
defaults write com.apple.dock show-recents -bool false
mkdir -p "$HOME/Screenshots" && defaults write com.apple.screencapture location "$HOME/Screenshots"
killall Dock Finder SystemUIServer 2>/dev/null || true
