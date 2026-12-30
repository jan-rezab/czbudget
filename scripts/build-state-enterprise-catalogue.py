#!/usr/bin/env python3
"""Expand the international comparison with the sourced Czech state inventory."""
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]

# Reviewed rows that belong among the three largest of their country. Each figure was read in the cited document.
REVIEWED = [
    dict(id='SWE-POSTNORD', country_code='SWE', country_cs='Švédsko', country_en='Sweden', company='PostNord AB', sector='postal', source_revenue_m=37797, currency='SEK', period='2024', ownership_pct=60.7, ownership_cs='Švédský stát 60,7 %, zbytek dánský stát', ownership_en='Swedish state 60.7%, the rest the Danish state', metric_cs='čisté tržby', metric_en='net sales', note_cs='Pošta společná pro Švédsko a Dánsko. Počítáme ji jednou, u většinového vlastníka.', note_en='Postal group shared by Sweden and Denmark. It is counted once, under the majority owner.', source_title='PostNord Year-end Report 2024', source_url='https://news.cision.com/postnord/r/postnord--year-end-report-2024---strong-end-to-the-year,c4104826'),
    dict(id='DNK-ENERGINET', country_code='DNK', country_cs='Dánsko', country_en='Denmark', company='Energinet', sector='energy', source_revenue_m=11601, currency='DKK', period='2024', ownership_pct=100, ownership_cs='Dánský stát 100 %', ownership_en='Danish state 100%', metric_cs='čistý obrat skupiny', metric_en='group net revenue', note_cs='Provozovatel přenosové sítě elektřiny a plynu. Údaj je po vyrovnání regulovaných tarifů; před ním 12 865 mil. DKK.', note_en='Operator of the electricity and gas transmission grids. The figure is after settling regulated tariffs; before that it is DKK 12,865 m.', source_title='Energinet Integreret årsrapport 2024, PDF p. 11', source_url='https://energinet.dk/media/5qgdbkxd/arsrapport-2024-ny-1.pdf#page=11'),
    dict(id='GBR-ROYALMINT', country_code='GBR', country_cs='Spojené království', country_en='United Kingdom', company='The Royal Mint', sector='manufacturing', source_revenue_m=1352.462, currency='GBP', period='FY 2023/24', ownership_pct=100, ownership_cs='Ministerstvo financí (HM Treasury) 100 %', ownership_en='HM Treasury 100%', metric_cs='výnosy skupiny', metric_en='consolidated revenue', note_cs='Mincovna. Většinu výnosů tvoří prodej drahých kovů (1 150 mil. GBP), proto výnosy silně závisejí na ceně zlata. Finanční rok končí 31. března 2024.', note_en='The national mint. Most of the revenue is sales of precious metals (GBP 1,150 m), so it depends heavily on the gold price. Financial year ended 31 March 2024.', source_title='Royal Mint Trading Fund Annual Report 2023–24, PDF p. 62 and 78', source_url='https://assets.publishing.service.gov.uk/media/66a8f08b0808eaf43b50d9e5/TRM_Trading_Fund_2023-24_Digital_Single_Pages_P3.pdf#page=62'),
    dict(id='UKR-UDI', country_code='UKR', country_cs='Ukrajina', country_en='Ukraine', company='Ukrainian Defense Industry', sector='defence', source_revenue_m=3010, currency='USD', period='2024', ownership_pct=100, ownership_cs='Ukrajinský stát 100 %', ownership_en='Ukrainian state 100%', metric_cs='celkové výnosy podle SIPRI', metric_en='total revenue according to SIPRI', note_cs='Státní zbrojní skupina, dříve Ukroboronprom. Údaj sestavil institut SIPRI a zaokrouhlil ho na 10 mil. USD; konsolidovanou závěrku s výnosy jsme nenašli.', note_en='State defence group, formerly Ukroboronprom. The figure was compiled by SIPRI and rounded to USD 10 m; we found no consolidated accounts stating revenue.', source_title='SIPRI Top 100 arms companies 2024', source_url='https://www.sipri.org/sites/default/files/2025-11/fs_2512_top_100_2024.pdf'),
    dict(id='POL-TOTALIZATOR', country_code='POL', country_cs='Polsko', country_en='Poland', company='Totalizator Sportowy', sector='betting', source_revenue_m=None, currency='PLN', period='2024', ownership_pct=100, ownership_cs='Polský stát 100 %', ownership_en='Polish state 100%', metric_cs='Výnosy nesrovnatelné', metric_en='Revenue not comparable', note_cs='Státní loterie uvádí za rok 2024 výnosy 69,2 mld. PLN. Je to ale hlavně částka vsazená hráči; 63,1 mld. PLN se vrátilo na výhrách. S tržbami ostatních podniků se proto neporovnává.', note_en='The state lottery reports PLN 69.2 bn of revenue for 2024. But that is mostly money staked by players; PLN 63.1 bn went back as winnings. It is therefore not compared with the sales of other enterprises.', source_title='Business Insider Polska / PAP, 18 July 2025, citing the 2024 annual report', source_url='https://businessinsider.com.pl/biznes/hazard-polakow-napedza-budzet-panstwowy-monopolista-ujawnil-dane-i-prognozy/e7zfc24'),
]

# National portfolios published by the owner, with revenue for (almost) every enterprise. The sector is our classification.
PORTFOLIOS = {
    'SWE': dict(country_cs='Švédsko', country_en='Sweden', owner_cs='Švédský stát', owner_en='Swedish state', metric_cs='čisté tržby', metric_en='net sales',
        title='Swedish Government — Annual report for state-owned enterprises 2024',
        known={'Vattenfall': 'SWE-VATTENFALL', 'Systembolaget': 'SWE-SYSTEM', 'Luossavaara-Kiirunavaara (LKAB)': 'SWE-LKAB', 'PostNord': 'SWE-POSTNORD'},
        sectors={'Akademiska Hus': 'real_estate_tourism', 'Almi': 'finance', 'Apotek Produktion & Laboratorier (APL)': 'health', 'Apoteket': 'health', 'Arlandabanan Infrastructure': 'transport', 'Green Cargo': 'transport', 'Göta kanalbolag': 'real_estate_tourism', 'Infranord': 'transport', 'Jernhusen': 'real_estate_tourism', 'Kungliga Dramatiska teatern (Dramaten)': 'culture', 'Kungliga Operan (Operan)': 'culture', 'Miljömärkning Sverige': 'public_services', 'RISE Research Institutes of Sweden': 'research', 'Samhall': 'public_services', 'Saminvest': 'finance', 'SBAB Bank': 'finance', 'SJ': 'transport', 'Specialfastigheter Sverige': 'real_estate_tourism', 'Statens Bostadsomvandling': 'real_estate_tourism', 'Sveaskog': 'natural_resources', 'Svensk Exportkredit (SEK)': 'finance', 'Svensk-Danska Broförbindelsen (Svedab)': 'transport', 'Svenska rymdaktiebolaget (SSC)': 'research', 'Svenska skeppshypotekskassan': 'finance', 'Svenska Spel': 'betting', 'Svevia': 'transport', 'Swedavia': 'transport', 'Swedfund International': 'finance', 'Teracom Group': 'telecom', 'VisitSweden': 'real_estate_tourism', 'Voksenåsen': 'real_estate_tourism'}),
    'CHE': dict(country_cs='Švýcarsko', country_en='Switzerland', owner_cs='Švýcarská konfederace', owner_en='Swiss Confederation', metric_cs='výnosy', metric_en='revenue',
        title='Swiss Federal Finance Administration — Federal enterprises and institutions 2024',
        known={'Schweizerische Bundesbahnen SBB': 'CHE-SBB', 'Swisscom': 'CHE-SWISSCOM', 'Die Schweizerische Post': 'CHE-POST'},
        sectors={'Skyguide': 'transport', 'RUAG MRO Holding AG (RUAG MRO)': 'defence', 'RUAG International Holding AG (RUAG International)': 'defence', 'Swiss Investment Fund for Emerging Markets SIFEM': 'finance', 'Identitas': 'agriculture_food'}),
}


def portfolio(code, records):
    """Add every majority state-owned enterprise from the owner's own list; statutory bodies and minority stakes stay out."""
    spec = PORTFOLIOS[code]
    shard = json.loads((ROOT / f'data/public-entity-directory/{code}.v1.json').read_text())
    by_id = {r['id']: r for r in records}
    for values in shard['records']:
        row = dict(zip(shard['fields'], values))
        for field in shard['dictionary_fields']:
            row[field] = shard['dictionaries'][field][row[field]]
        share = row['ownership_share_pct']
        if row['entity_class'] != 'controlled_enterprise' or share is None or share <= 50:
            continue
        name = row['name']
        if name in spec['known']:
            existing = by_id[spec['known'][name]]
            assert existing['source_revenue_m'] == row['revenue'], (name, existing['source_revenue_m'], row['revenue'])
            assert existing['ownership_pct'] == share, (name, share)
            existing['employees'] = row['employees']
            continue
        revenue, text = row['revenue'], f'{share:g}'
        records.append(dict(id=row['record_id'], directory_source=row['source_id'], country_code=code, country_cs=spec['country_cs'], country_en=spec['country_en'],
            company=name.split(' (')[0], sector=spec['sectors'][name], source_revenue_m=revenue, currency=row['currency'], period='2024', ownership_pct=share,
            ownership_cs=f"{spec['owner_cs']} {text.replace('.', ',')} %", ownership_en=f"{spec['owner_en']} {text}%",
            metric_cs=spec['metric_cs'] if revenue is not None else 'Výnosy nedostupné', metric_en=spec['metric_en'] if revenue is not None else 'Revenue unavailable',
            note_cs='Údaj z přehledu, který vydává stát jako vlastník.' if revenue is not None else 'Přehled státu jako vlastníka u tohoto podniku výnosy neuvádí.',
            note_en="The figure comes from the overview published by the state as owner." if revenue is not None else "The state's overview gives no revenue for this enterprise.",
            employees=row['employees'], source_title=spec['title'], source_url=row['source_url']))


def czech_accounts(records, strategic):
    """Attach the individual 2024 results of the 38 strategic state companies. They never replace the ranking value."""
    by_ico = {r['ico']: r for r in records if r.get('ico')}
    for row in strategic['entities']:
        metrics, sheet = row['metrics'], row['balance_sheet']
        by_ico[row['ico']]['accounts_2024'] = dict(name=row['name'], turnover_m=metrics['turnover'], net_result_m=metrics['net_result'], assets_m=metrics['total_assets'], equity_m=metrics['equity'],
            cash_m=round(sheet['cash_czk'] / 1e6, 1), employees=metrics['employees'], source_url=f"{strategic['sources'][0]['url']}#page={row['source_page']}", cash_source_url=sheet['source']['url'])

def build():
    path = ROOT / 'data/state-owned-enterprises.v1.json'
    catalogue = json.loads(path.read_text())
    inventory = json.loads((ROOT / 'data/cz-public-entities-2024.json').read_text())
    strategic = json.loads((ROOT / 'data/cz-state-enterprises-2024.json').read_text())
    source = strategic['sources'][0]
    # Retain the existing, explicitly scoped international comparison values.
    retained = {'45274649': 'CZE-CEZ', '26463318': 'CZE-OTE', '60193531': 'CZE-CEPRO'}
    reviewed = {row['id'] for row in REVIEWED}
    records = [r for r in catalogue['records'] if not r.get('inventory_ico') and not r.get('directory_source') and r['id'] not in reviewed]
    records.extend(dict(row) for row in REVIEWED)
    for row in inventory['entities']:
        if row['category'] != 'Firma' or row['owner_level'] != 'Stát':
            continue
        if row['ico'] in retained:
            next(r for r in records if r['id'] == retained[row['ico']])['ico'] = row['ico']
            continue
        financial = row['strategic_highlight']
        sector = row.get('classification', {}).get('sector_code', 'other')
        note_en = 'Individual entity, not consolidated group accounts. ' if financial else 'Revenue is not available in the current dataset. '
        note_cs = 'Samostatný subjekt, nikoli konsolidovaná skupina. ' if financial else 'Výnosy nejsou v aktuálním datasetu dostupné. '
        if sector == 'finance':
            note_en += 'Financial institution: turnover is not directly comparable with non-financial company revenue. '
            note_cs += 'Finanční instituce: obrat není přímo srovnatelný s výnosy nefinančních firem. '
        records.append(dict(id=f"CZE-{row['ico']}", inventory_ico=row['ico'], ico=row['ico'], country_code='CZE', country_cs='Česko', country_en='Czechia', company=row['name'], sector=sector, source_revenue_m=row['revenue_mczk'], currency='CZK', period='2024', ownership_pct=None, ownership_cs='Stát — přesný podíl neuveden', ownership_en='State-controlled — exact share not supplied', metric_cs='obrat samostatného subjektu' if financial else 'Výnosy nedostupné', metric_en='individual-entity turnover' if financial else 'Revenue unavailable', note_cs=note_cs+'Přesný vlastnický podíl není v inventáři uveden.', note_en=note_en+'The inventory does not supply an exact ownership percentage.', source_title=source['title'] if financial else inventory['sources'][0]['item'], source_url=source['url'] if financial else inventory['sources'][0]['url']))
    for code in PORTFOLIOS:
        portfolio(code, records)
    czech_accounts(records, strategic)
    catalogue['records'] = records
    catalogue['coverage'] = 'Czech state-controlled companies from the 2024 public-entity inventory, every majority state-owned enterprise in the Swedish and Swiss government portfolios, and at least the three largest found in each other comparison country. Missing revenue and ownership shares remain null; this is not a complete state portfolio.'
    catalogue['as_of'] = '2026-12-30'
    path.write_text(json.dumps(catalogue, ensure_ascii=False, indent=2)+'\n')

if __name__ == '__main__':
    build()
