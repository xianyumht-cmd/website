const fs = require('fs');
const path = require('path');
const vm = require('vm');

const catalogFile = path.resolve(__dirname, '../../src/assets/data/nav-catalog.js');
const source = fs.readFileSync(catalogFile, 'utf8');
const context = {};
const executable = source.replace(/export default navDataTranslations;\s*$/, 'globalThis.catalog = navDataTranslations;');

if (executable === source) throw new Error('The NAV catalog export contract changed');
vm.runInNewContext(executable, context, { filename: catalogFile });

function items(language, category) {
    const sections = context.catalog[language].sections;
    const section = sections.find(item => item.id === category);
    if (!section) throw new Error('Missing NAV section: ' + category);
    return section.items;
}

describe('maintained daily and weekly NAV resources', () => {
    for (const language of ['zh', 'en']) {
        test(language + ' daily cards use approved replacements and remove retired resources', () => {
            const daily = items(language, '天卡专区');
            expect(daily.find(item => item.title === 'HE B').url).toBe('https://wwauv.lanzn.com/b00ybhuead');
            const ex = daily.find(item => item.title === 'EX');
            expect(ex.url).toBe('https://wwus.lanzoum.com/b0zl8q8rg');
            expect(ex.description).toContain('123');
            for (const name of ['LSC', 'DC', '龙珠', 'Space']) {
                expect(daily.some(item => item.title === name)).toBe(false);
            }
            expect(daily.some(item => item.title === 'MAX')).toBe(true);
            expect(daily.some(item => item.title === 'KK')).toBe(true);
        });

        test(language + ' weekly cards keep approved links, password case, and removals', () => {
            const weekly = items(language, '周卡专区');
            const expected = [
                ['LEI', 'http://211.154.22.179:88/3', null],
                ['OFF', 'https://wwash.lanzouw.com/b019vvm2ve', '123'],
                ['乡里别', 'https://wwus.lanzoum.com/s/xianglibie', 'xiang'],
                ['jinX', 'https://wwavz.lanzout.com/s/baobaoniubi', 'JinXNB'],
                ['LF', 'https://wwalp.lanzout.com/b01euznwbi', '123'],
                ['LK', 'https://zkgame.lanzoul.com/b00v0ctduh', null],
                ['app', 'https://wwbuq.lanzouu.com/b00jfkosle', null]
            ];

            for (const [name, url, password] of expected) {
                const matches = weekly.filter(item => item.title === name);
                expect(matches).toHaveLength(1);
                expect(matches[0].url).toBe(url);
                if (password) expect(matches[0].description).toContain(password);
            }

            for (const name of ['LX', 'VK', 'TSL', '时光', 'Time', 'TAB', 'TEST', 'FJ', 'viperlite', 'KL', 'KML']) {
                expect(weekly.some(item => item.title === name)).toBe(false);
            }
            expect(weekly.some(item => item.title === 'SOL')).toBe(true);
            expect(weekly.some(item => item.title === 'LTY')).toBe(true);
            expect(items(language, '月卡专区').some(item => item.title === 'LEI')).toBe(true);
        });
    }
});

describe('NAV dance resource link', () => {
    test('Chinese catalog points to the current Feishu guide', () => {
        const dance = items('zh', '过炫舞专区');
        expect(dance).toHaveLength(1);
        expect(dance[0].title).toBe('过炫舞');
        expect(dance[0].url).toBe('https://tcnnh75d6cqg.feishu.cn/wiki/In0kwB2rliSIm2kTXxyc95Ssnwf');
    });
});

describe('NAV QQ Speed resource link', () => {
    for (const language of ['zh', 'en']) {
        test(language + ' catalog exposes the approved QQ Speed guide', () => {
            const speed = items(language, 'QQ飞车专区');
            expect(speed).toHaveLength(1);
            expect(speed[0].url).toBe('https://tcnnh75d6cqg.feishu.cn/docx/EHV9dO3I0oEGmKx9McBcrD76ngc');
        });
    }
});

describe('December NAV catalog refresh', () => {
    for (const language of ['zh', 'en']) {
        test(language + ' new daily and integrated resources use approved metadata', () => {
            const expectedDaily = [
                ["Sword","https://sword.fuzhunb.com/","8888"],
                ["TTS","https://wwaql.lanzouu.com/b002wedjcj","123"],
                ["NB","https://share.feijipan.com/s/fAf8cgMy",null],
                ["WJ","https://wwbdx.lanzouu.com/s/wnbyyds","123"],
                ["RC","https://share.feijipan.com/s/58xxTsL1",null],
                ["BM","https://wwbuq.lanzoum.com/b00jfs4foh",null]
            ];
            const daily = items(language, '天卡专区');
            expect(daily).toHaveLength(16);
            for (const [name, url, password] of expectedDaily) {
                const matches = daily.filter(item => item.title === name);
                expect(matches).toHaveLength(1);
                expect(matches[0].url).toBe(url);
                if (password) expect(matches[0].description).toContain(password);
            }
            expect(items(language, '周卡专区')).toHaveLength(9);
            const integrated = items(language, '一体化区');
            expect(integrated).toHaveLength(2);
            expect(integrated.filter(item => item.title === 'NE')).toHaveLength(1);
            expect(integrated.find(item => item.title === 'NE').url).toBe('https://wwbry.lanzn.com/b0188u9p5i');
            for (const name of ['NS', 'TE', 'NB']) {
                expect(integrated.some(item => item.title === name)).toBe(false);
            }
        });
    }
});
