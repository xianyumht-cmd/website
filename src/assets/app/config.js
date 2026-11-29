'use strict';

import siteConfig from '../data/site-config.json';

// Explicitly define window.locationApp immediately in global scope
window.locationApp = window.locationApp || {};

const linkConfig = {
    qunliao1: siteConfig.links.shop,
    'shop-route-primary': siteConfig.links.shop,
    'shop-route-secondary': siteConfig.links.secondaryShop,
    qunliao2: siteConfig.links.blog,
    qunliao3: siteConfig.links.rent,
    qunliao4: siteConfig.links.nav,
    qunliao5: siteConfig.links.backupShop,
    qunliao6: siteConfig.links.backupRent
};

function openLink(url, target = '_blank') {
    // 恢复标准逻辑：直接在新标签页打开，确保最大兼容性
    try {
        window.open(url, target);
        console.log('Opened link:', url);
    } catch (error) {
        console.error('Failed to open link:', error);
        // 降级处理
        const link = document.createElement('a');
        link.href = url;
        link.target = target;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }
}

function getUrl(id) {
    return linkConfig[id];
}

function initializeLinks() {
    console.log('Initializing links...');
    Object.keys(linkConfig).forEach(id => {
        const element = document.getElementById(id);
        if (element) {
            // Keep the shop routes native so each link supports normal browser navigation.
            if (['qunliao1', 'qunliao5', 'shop-route-primary', 'shop-route-secondary'].includes(id) && element instanceof HTMLAnchorElement) {
                element.href = linkConfig[id];
                return;
            }
            console.log('Found element:', id);
            element.style.cursor = 'pointer';
            element.addEventListener('click', function(e) {
                console.log('Clicked:', id);
                e.preventDefault();

                // 立即执行打开逻辑，避免被浏览器拦截
                if (id === 'qunliao4') {
                    window.location.href = linkConfig[id];
                } else {
                    openLink(linkConfig[id]);
                }

                // 动画效果并行执行
                element.style.transform = 'scale(0.95)';
                setTimeout(() => {
                    element.style.transform = '';
                }, 150);
            });
            element.addEventListener('keydown', function(e) {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    element.click();
                }
            });
        }
    });
}

function init() {
    initializeLinks();
    console.log('Location.js initialized successfully');
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
} else {
    init();
}

// Assign methods to global object
window.locationApp.init = init;
window.locationApp.openLink = openLink;
window.locationApp.getUrl = getUrl;
