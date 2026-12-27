// Tudo o que distingue este produto. O codigo comum esta em app/kit e nao se altera aqui.
(function(){const N='https://services6.arcgis.com/eMd5K6XXEvJETxfQ/arcgis/rest/services/prd_whc_sites_dossiers_elements_v2_view/FeatureServer/';
window.WW_CONFIG={
 idioma:'en',autoridade:'UNESCO',id:'heritage_atlas_v03',titulo:'European World Heritage Atlas',
 pergunta:'Where are the surroundings of World Heritage sites changing, and what do the data show?',
 enquadramento:'502 sites in the 46 Council of Europe member States. A where&why Lab prototype, not affiliated with UNESCO.',
 creditos:'List and boundaries: UNESCO',mapa:{centro:[12,50],zoom:3.4},
 categorias:{Cultural:['Cultural','c1'],Natural:['Natural','c3'],Mixed:['Mixed','c2']},
 zonas:{core:'Inscribed property',buffer:'Official buffer zone'},
 limites:{core:N+1,buffer:N+2,id:'property_id',ref:'element_serial_number',nome:'element_name_en',campos:'property_id,element_serial_number,element_name_en'},
 pagina:'https://whc.unesco.org/en/list/',envolvente:{inicial:500,opcoes:[250,500,1000,2000]},
 datasUsos:['2018-01-01','2022-01-01','2026-01-01'],
 fontes:['LAB-001','LAB-002','LAB-020','LAB-021','LAB-030','LAB-090'],
 afirma:['Where the sites are and, when UNESCO publishes them, the boundaries of the property and its buffer zone.','How buildings and recorded uses differ today between the property, the buffer zone and the surroundings.','In which zones built-up area moved, from 2017 to 2023, beyond its yearly fluctuation.'],
 naoAfirma:['It does not explain why a zone changed.','It does not measure effects on heritage value or replace an impact assessment.','It does not rank sites or say which are at risk.','A low count may mean missing mapping rather than little activity.','In centres already built up, the land series cannot show works, demolition or densification.','The surroundings are a reading distance with no legal status.'],
 validacao:'Data origin and calculations were checked on test sites. The reading thresholds are not calibrated. There has been no validation on the ground, with site managers or of impact.'};
})();
