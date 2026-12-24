(()=>{const module={exports:{}},require={main:0};
// Estima la nutrición y clasifica el gluten de cada receta a partir de sus ingredientes. Lo usa armar-app.js.
// node nutricion.js v  -> ingredientes sin reconocer y control contra los valores que publicaron los autores
// Cada fila: expresión | kcal prot carb azúcar grasa saturada fibra (por 100 g) | d densidad g/ml | u gramos por unidad | gluten (0 no, 1 sí, 2 mirar etiqueta) | marcas
// marcas: c carne  x cerdo  a ave  p pescado  l lácteo  h huevo  n frutos secos  m maní  s soja  e sésamo  H harina o masa  S muy salado  z azúcar agregada  b alcohol
const T = `
(sal|flor de sal|agua|hielo|pimienta|bicarbonato|colorante|cremor|dioxido|emulsionante|humo liquido|laurel|hojas? de laurel|carbon activado|espirulina)\\b|0 0 0 0 0 0 0|1|5|0|
polvo de hornear|polvo leudante|0 0 0 0 0 0 0|.9|10|2|
(ralladura|piel|cascara|esencia|extracto de vainilla|pasta de vainilla|vainilla\\b(?!s)|chaucha de vainilla|media vaina|gotas de|romero|tomillo|oregano|comino|canela|rama canela|clavos? de olor|nuez moscada|curcuma|curry|cardamomo|anis|azafran|provenzal|especias|condimento|pimenton|aji molido|aji seco|cayena|hierbas|coriandro|cebolla en polvo|ajo en polvo|ajo molido|ajo seco|perejil seco|albahaca seca|menta seca|chile en polvo|jalapeno seco|echalote seco|hinojo seco|lavanda|semillas de (alcaravea|apio)|acido citrico|salvia|hojas de (albahaca|menta|salvia))|0 0 0 0 0 0 0|.4|1|2|
(stevia|edulcorante|endulzante|eritritol)|0 0 0 0 0 0 0|.8|1|0|
(vinagre|jugo de (los )?(limon|lima|citricos|[½¼\\d]|medio|un cuarto)|ralladura y jugo|jugo y)|22 .3 6 2 0 0 .3|1|30|0|
(aceto|reduccion de aceto|crema balsamica)|88 .5 17 15 0 0 0|1.1|15|0|
aceite picante crocante|600 3 12 4 60 9 3|.9|15|2|s
(aceite|manteca de cacao|manteca de coco)|884 0 0 0 100 14 0|.92|14|0|
(grasa)|900 0 0 0 100 39 0|.9|14|0|cx
(manteca vegetal|manteca vegana)|717 .2 .5 0 80 30 0|.95|10|0|
(manteca|ghee)|717 .9 .1 .1 81 51 0|.95|10|0|l
(parmesano vegano|queso vegano)|300 3 20 0 23 18 1|.45|30|2|s
levadura nutricional|350 48 36 0 4 .5 22|.3|5|2|
(levadura|jarabe de malta)|300 38 38 0 6 1 25|.6|10|0|
(extracto de malta)|320 6 71 50 0 0 0|1.4|10|1|z
masa madre|220 6 45 1 .7 .1 1.7|1|20|1|H
(goma xantana|xantana|pectina|agar)|320 0 80 0 0 0 78|.6|3|0|
gelatina light|300 60 10 0 0 0 0|.7|12|0|c
gelatina|335 85 0 0 0 0 0|.7|7|0|c
proteina|380 78 8 5 5 2.5 1|.35|30|2|l
(pudin proteico)|85 10 7 5 1.5 1 0|1|150|2|l
(azucar|dextrosa|parte azucar)|398 0 99.7 99.7 0 0 0|.85|10|0|z
parte almibar|260 0 65 65 0 0 0|1.3|10|0|z
miel (?!de granada)|310 .3 81 78 0 0 .2|1.4|20|0|zi
miel$|310 .3 81 78 0 0 .2|1.4|20|0|zi
(miel|glucosa|jarabe|sirope|melaza)(?! de granada)|310 .3 81 78 0 0 .2|1.4|20|0|z
melaza de granada|290 .3 71 60 .2 0 .5|1.35|20|0|z
dulce de leche sin azucar|190 7 38 12 3 2 0|1.25|20|0|l
(dulce de leche|toffee|caramelo)|315 6.5 55 50 7.5 4.5 0|1.25|20|0|lz
(leche condensada|lata de leche condensada)|321 8 54 54 8.7 5.5 0|1.3|395|0|lz
leche en polvo|496 26 38 38 27 17 0|.45|10|0|l
(crema de leche de coco|leche de coco|crema de coco)|200 2 4 3 21 18 0|.98|400|0|
leche de almendras|15 .5 .4 0 1.1 .1 .3|1.03|200|0|n
(bebida de almendras)|15 .5 .4 0 1.1 .1 .3|1.03|200|0|n
leche vegetal|40 1.5 5 2 1.5 .2 .5|1.03|200|2|
leche descremada|35 3.4 5 5 .2 .1 0|1.03|200|0|l
(leche|suero de leche|jocoque|parte leche)|61 3.2 4.8 4.8 3.3 1.9 0|1.03|200|0|l
polvo para chantilli|480 5 70 60 20 17 0|.4|75|2|lz
crema de arroz|150 .5 9 3 12 1.5 .5|1|100|2|
crema vegetal|250 1 10 8 24 20 0|.98|200|2|s
(crema untable|cremas? untables?|crema de (avellanas|cacao|chocolate|lotus)|nutella|praline)|540 6 57 54 31 10 4|1.2|20|2|lnz
(crema acida|creme fraiche)|195 2.4 4.6 3.5 19 11 0|1|20|0|l
pote de crema|340 2.8 2.8 2.8 36 23 0|.99|200|0|l
(crema de leche|crema para batir|crema chantilli|crema liviana|crema espesa|crema\\b)|320 2.3 3 3 33 21 0|.99|20|0|l
helado|207 3.5 24 21 11 6.8 .7|.6|65|2|lz
(yogur griego descremado|yogur griego light)|59 10 3.6 3.2 .4 .1 0|1.05|170|0|l
yogur(es)? griegos?|97 9 4 4 5 2.4 0|1.05|170|0|l
(yogur|labneh|tzatziki)|61 3.5 4.7 4.7 3.3 2.1 0|1.03|150|0|l
(pote de queso crema)|300 6 5 4 29 17 0|1|290|0|l
(queso crema (light|descremado))|180 8 7 6 13 8 0|1|20|0|l
(queso (crema|labneh|mascarpone|untable)|mascarpone|grande de queso crema|generosa de queso crema|un poco de queso crema)|320 6 5 4 31 18 0|1|20|0|l
(ricota magra|queso cottage|queso tvorog|ricota o cottage)|98 12 4 3 4 2.3 0|1|30|0|l
ricota|165 11 4 .5 12.5 8 0|1|30|0|l
burrata|270 14 2 1 23 15 0|1|125|0|l
(queso (parmesano|reggianito|sardo|pecorino|grana)|provolone rallado)|400 34 4 .5 27 17 0|.42|10|0|lS
queso (feta|blanco tipo feta|de cabra|fresco)|268 15 4 3 21 14 0|.6|30|0|lS
queso (azul|roquefort|gorgonzola)|355 21 2.3 .5 29 19 0|.55|20|0|lS
(queso mozzarella|mozzarella|queso (muzzarella|cremoso|port salut|burrata))|290 22 2.5 1 21 13 0|.45|25|0|l
(bol de queso)|330 23 2 .5 26 16 0|.45|150|0|l
(fetas? de queso|bastones de queso|queso|cuatro quesos)|355 24 2 .5 28 18 0|.45|22|0|lS
(yemas?|las \\d+ yemas)|322 16 3.6 .6 27 9.6 0|1.03|18|0|h
(claras?)|52 11 .7 .7 .2 0 0|1.03|33|0|h
(huevos?)|143 12.6 .7 .4 9.5 3.1 0|1.03|52|0|h
harina de almendras?|600 21 20 4 52 4 11|.4|10|2|n
harina de coco|400 18 60 9 13 11 38|.45|10|2|H
harina de garbanzos?|387 22 58 11 6.7 .7 11|.4|10|2|H
(harina de (maiz|arroz|sorgo))|365 7 78 1 2.5 .4 5|.6|10|2|H
harina de avena|380 14 66 1 7 1.2 10|.42|10|1|H
harina integral|340 13 72 .4 2.5 .4 10.7|.5|10|1|H
harina(?! (sin gluten|sin tacc))|364 10.5 76 .3 1 .2 2.7|.53|10|1|H
(trigo sarraceno|harina de trigo sarraceno)|343 13 71 0 3.4 .7 10|.7|10|2|
almidon de trigo|350 .3 86 0 .2 0 1|.55|10|2|H
(almidon|fecula|maicena|un poco de almidon)|375 .3 90 0 .1 0 .9|.55|10|2|
polenta|362 8 77 1 2.7 .4 5|.65|40|2|H
(semola|semolina)|360 12.7 73 0 1 .2 3.9|.7|10|1|H
trigo burgol|342 12 76 .4 1.3 .2 12.5|.75|40|1|H
(avena|copos de avena|granola)|385 14 66 1 7 1.2 10.5|.38|10|1|
(quinoa pop)|380 13 72 3 5 .6 7|.1|10|2|
quinoa cocida|120 4.4 21 1 1.9 .2 2.8|.75|60|2|
quinoa|368 14 64 3 6 .7 7|.75|40|2|
(cereales|copos de maiz|bolitas de cereal)|375 7 84 8 1 .3 3|.13|15|1|H
arroz (cocido|prehervido|a medio cocer|hervido)|130 2.5 28 0 .3 .1 .4|.7|60|0|
arroz|360 7 79 .1 .7 .2 1.3|.8|60|0|
(galletitas? de arroz|galletas de arroz)|387 8 81 1 3 .6 4|.1|9|2|H
(obleas? de papel de arroz|obleas? de arroz|papel de arroz)|340 5 80 0 .5 0 1|.3|9|0|
(algas? nori|hoja de nori)|35 6 5 0 .3 0 1|.1|3|2|
(galletitas?|galletas|vainillas|speculoos|pretzels|migas de galletita|paquetes? (de )?(vainillas|galletitas)|conos)|460 7 70 30 17 7 2.5|.45|8|1|Hz
pionono|300 8 55 30 5 1.5 1.5|.3|200|1|Hhz
malvaviscos?|320 1.8 81 58 .2 0 0|.2|8|2|zc
(panko|pan rallado|rebozado)|385 12 72 6 5 1 4.5|.35|10|1|H
baguette|270 9 55 4 2 .5 2.7|.25|250|1|H
pan frances|270 9 55 4 2 .5 2.7|.25|200|1|H
(pan pita|rebanadas? de pan|pan\\b)|265 9 50 4 3 .7 2.7|.25|60|1|H
croissant|406 8 46 11 21 12 2.6|.3|60|1|Hl
masa de croissant|390 7 42 7 21 12 2|1|250|1|Hl
(masas? de hojaldre|hojaldre|tapas? de tarta hojaldrada)|480 6.5 42 1.5 32 14 1.6|1|230|1|H
(tapas para dim sum|tapas para dumplings)|290 9 59 1 1 .2 2|1|9|1|H
tapas? (de|para) empanadas?|330 7 48 1.5 12 5 2|1|30|1|H
(tapa de tarta|masa de tarta|tapas? de tarta|tapas\\b)|380 7 48 1.5 18 7 2|1|200|1|H
(tortillas? de maiz)|218 5.7 45 .9 2.9 .5 6|.3|26|2|H
(tortillas? de trigo grandes?|tortilla de trigo grande)|310 8 50 3 8 3 3|.3|70|1|H
(tortillas?|piadinas?)|310 8 50 3 8 3 3|.3|50|1|H
nachos|495 7 62 1 25 3 5|.12|30|2|H
(spaghetti cocidos|pasta cocida)|158 5.8 31 .6 .9 .2 1.8|.6|180|1|H
(ñoquis|noquis)|150 4 32 .6 .8 .3 2|.7|200|1|H
(fideos de arroz)|364 6 80 0 .6 .2 1.6|.4|80|0|H
(pasta anko)|240 6 55 38 .5 0 5|1.2|20|0|z
(pasta de pistacho)|600 20 25 8 48 6 9|1.1|15|2|n
pasta de datil|290 2 75 66 .3 0 8|1.2|20|0|
(pasta de mani|mantequilla de mani|crema de mani)|600 25 20 8 50 10 7|1.07|15|2|m
(pasta de speculoos|crema de lotus)|580 3 57 37 38 8 1|1.1|15|1|z
(pasta de (aji|morron|pimenton))|90 3 15 9 2 .3 4|1.1|15|2|S
(pasta de miso|miso)|200 12 26 6 6 1 5|1.1|17|1|sS
canelones|365 13 74 2.7 1.5 .3 3.2|.4|10|1|H
fideos integrales|350 13.5 71 2.5 2.5 .5 9|.4|90|1|H
(pasta (seca|corta|a eleccion)|pasta\\b|spaghetti|espagueti|fettuccine|penne|fusilli|fideos?|laminas de lasagna)|365 13 74 2.7 1.5 .3 3.2|.4|90|1|H
(masa escaldada|masa\\b)|250 6 45 2 4 1 1.5|1|15|1|H
bechamel|130 4 9 5 9 5 .2|1.05|300|1|Hl
cacao|300 20 54 1.5 14 8 33|.42|5|2|
(chocolate blanco|chips de chocolate blanco)|540 6 59 59 32 19 0|.65|20|2|lz
chocolate con leche|535 7.6 59 52 30 18 3.4|.65|20|2|lz
chocolate sin azucar|480 7 45 1 36 21 14|.65|20|2|l
(chocolate (negro |amargo |puro )?(70|72|75|80|85|100) ?%|chocolate amargo|chocolate negro|chocolate puro)|590 8 46 25 42 24 11|.65|20|2|z
(tableta de chocolate|chocolate|chips de chocolate|mini chips)|530 5 60 48 32 18 7|.65|20|2|z
hummus|166 7 14 .5 9.6 1.4 6|1.05|100|2|e
(tahini|tahina)|595 17 21 .5 54 7.5 9|1.05|15|2|e
(sesamo|semillas de sesamo)|573 18 23 .3 50 7 12|.6|5|2|e
(semillas? de chia|chia)|486 17 42 0 31 3.3 34|.68|10|2|
semillas de (calabaza|zapallo)|560 30 11 1.4 49 8.7 6|.55|10|2|
(semillas?|mezcla de semillas|dukkah)|540 19 28 2 44 4.5 14|.6|10|2|
(nueces|pecan|avellanas?|almendras?|pistachos?|pinones|castanas de caju|frutos secos)|620 17 18 5 55 5.5 9|.5|3|2|n
castanas|200 2 44 11 1.3 .2 5|.6|10|0|
mani\\b|585 25 21 5 49 7 8.5|.6|10|2|m
(coco\\b|coco rallado|coco tostado)|600 6.5 24 7 60 54 15|.35|10|2|
(datiles?)|290 2.2 75 66 .3 0 7.5|.6|12|0|
(ciruelas? pasas?|pasas de uva|bayas de goji|pasas)|290 3 76 62 .5 .1 6|.6|8|0|
(mermelada)|250 .4 65 50 .1 0 1|1.3|20|0|z
(arandanos?|frutos rojos|frambuesas?|moras|cerezas|fruta fresca)|52 .9 12 8 .4 0 4|.6|2|0|
(frutillas?)|32 .7 7.7 4.9 .3 0 2|.6|15|0|
bananas?|89 1.1 23 12 .3 .1 2.6|.9|115|0|
(manzanas?|pure de manzana|peras?|ciruelas?|nectarinas?|kiwi|pure de kiwi|frutas?|ananas?|mango|higos?|sandia|uvas?|naranjas?|mandarinas?|granada|durazno)|55 .6 14 10.5 .2 0 2.3|.9|140|0|
jugo de|45 .4 11 9.5 .1 0 .2|1.03|80|0|
(limon|lima|rodaja de limon)|29 1.1 9 2.5 .3 0 2.8|1|90|0|
(palta|paltas)|160 2 8.5 .7 14.7 2.1 6.7|.95|150|0|
aceitunas?|145 1 4 0 15 2 3.3|.6|4|0|S
alcaparras?|23 2.4 5 .4 .9 .2 3|.6|1|0|S
(tomates? secos?)|258 14 56 38 3 .4 12|.25|4|0|
(salsa de tomate|tomate triturado|pure de tomate|lata de tomate|tomate cubeteado|tacita de salsa de tomate|un poco de la salsa de tomate)|32 1.5 6.5 4.5 .3 0 1.7|1.03|400|2|
extracto de tomate|82 4.3 19 12 .5 .1 4|1.1|15|0|
tomates? cherry|18 .9 3.9 2.6 .2 0 1.2|.6|12|0|
tomates?|18 .9 3.9 2.6 .2 0 1.2|.75|120|0|
(ajos?|dientes? de ajo|cabezas? de ajo)|149 6.4 33 1 .5 .1 2.1|.6|4|0|
(cebollas? de verdeo|verdeo|ciboulette|grande de ciboulette)|32 1.8 7.3 2.3 .2 0 2.6|.4|15|0|
cebolla (caramelizada|frita|dorada)|140 1.5 17 11 7 1 2.5|.7|60|2|
(cebollas?|cebollitas?|echalotes?)|40 1.1 9.3 4.2 .1 0 1.7|.65|120|0|
(puerros?|atados? de puerro)|61 1.5 14 3.9 .3 0 1.8|.4|120|0|
(perejil|cilantro|albahaca|eneldo|menta|ramas de|ramo de|atado de (perejil|cilantro)|grande de albahaca|berro|brotes|hojas verdes)|30 2.8 5 1 .6 .1 2.8|.15|10|0|
(jengibre|rodaja de jengibre)|80 1.8 18 1.7 .8 .2 2|.6|10|0|
(morron|morrones)|28 1 6 4.2 .3 0 2|.6|150|0|
(aji|ajies|jalapenos?|guindillas?|chile)|35 1.8 8 5 .3 0 1.8|.6|15|0|
(papines|papas?|pure de papa|papas? hervidas?)|77 2 17.5 .8 .1 0 2.1|.8|170|0|
papas fritas|312 3.4 41 .3 15 2.3 3.8|.4|100|2|
(boniatos?|batatas?|pure de boniato)|86 1.6 20 4.2 .1 0 3|.8|180|0|
(calabaza|zapallo|la piel de la calabaza)|36 1 9 3 .1 0 1.5|.7|1000|0|
zanahorias?|41 .9 9.6 4.7 .2 0 2.8|.5|70|0|
(berenjenas?)|25 1 6 3.5 .2 0 3|.4|300|0|
(zucchinis?|laminas de zucchini)|17 1.2 3.1 2.5 .3 .1 1|.55|220|0|
(chauchas?)(?! de vainilla)|31 1.8 7 3.3 .2 0 2.7|.5|6|0|
(brocoli|coliflor|repollitos|bandeja de repollitos)|33 2.6 6.5 1.8 .3 .1 2.8|.4|400|0|
(repollo|hojas de repollo|rodaja de repollo)|25 1.3 5.8 3.2 .1 0 2.5|.35|900|0|
(espinaca|acelga|kale|rucula|lechuga|bolsa de espinaca|atado de espinaca|paquete grande de acelga|hojas de kale|hoja de lechuga)|22 2.5 3.5 .4 .4 .1 2.2|.13|20|0|
(champinones|hongos|portobellos|bandeja de (champinones|hongos))|22 3.1 3.3 2 .3 0 1|.35|20|0|
(remolachas?)|43 1.6 9.6 6.8 .2 0 2.8|.7|130|0|
(pepinillos?)|12 .5 2.3 1.2 .3 0 1|.7|20|2|S
(pepinos?|tallos? de apio|apio)|15 .7 3.3 1.8 .1 0 .8|.55|180|0|
(lata de choclo|choclo|arvejas|tacita de arvejas)|85 4 17 5 1 .2 4.5|.65|200|0|
edamame|121 12 9 2.2 5.2 .6 5.2|.6|50|0|s
(lentejas|garbanzos|porotos|alubias) (crud|remojad|sec)\\w*|355 22 61 4 3 .4 15|.8|50|2|
(latas? de (garbanzos|lentejas|porotos))|125 7.5 20 2 1.8 .2 6.5|.7|240|2|
(lentejas|garbanzos|porotos|alubias)|125 7.5 20 2 1.8 .2 6.5|.7|100|2|
soja texturizada|340 50 33 7 1 .2 17|.3|30|2|s
tofu|120 13 3 .6 7 1 1.5|1|200|0|s
(salsa de soja|tamari|salsa teriyaki)|55 8 6 1 .5 0 .8|1.15|15|1|sS
(salsa de (ostras|hongos)|salsa hoisin|gochujang)|110 2 25 14 .3 0 .5|1.2|18|1|sS
salsa inglesa|90 1.5 19 14 .8 .1 1.5|1.1|15|2|pS
(salsa picante|sriracha|salsa sriracha|harissa)|90 1.5 19 14 .8 .1 1.5|1.1|15|2|S
(ketchup)|110 1.2 27 22 .1 0 .3|1.15|15|2|z
mostaza|66 4 6 3 4 .3 3.5|1.05|10|2|
mayonesa light|330 .8 9 4 33 4 0|.95|15|2|h
mayonesa vegana|600 .5 5 2 64 6 0|.93|15|2|
(mayonesa|salsa de ajo)|680 1 .6 .6 75 11 0|.93|15|2|h
pesto|480 5 6 2 48 9 2|.95|15|2|ln
caldo de (carne|pollo|pescado|hueso)|6 .5 .6 .2 .2 .1 0|1|250|2|cS
(caldo)|6 .5 .6 .2 .2 .1 0|1|250|2|S
(langostinos?|colas de langostino)|85 20 .2 0 .5 .1 0|.6|15|0|p
kanikama|95 7.6 15 6 .5 .1 0|.6|16|1|pS
(calamar|tubo de calamar)|92 15.6 3 0 1.4 .4 0|1|200|0|p
(latas? de (atun|lomitos de atun)|atun)|116 26 0 0 .8 .2 0|.7|120|0|pS
(salmon|penca de salmon|postas de salmon|filete de salmon)|206 20.5 0 0 13.5 3.1 0|1|180|0|p
(bacalao|merluza|pescado|anchoas)|82 18 0 0 .7 .1 0|1|180|0|p
(pechugas? de (pollo|pavo)|pechuga|fetas de pavo)|120 22.5 0 0 2.6 .6 0|.6|220|0|a
(muslos? de pollo|pollo)|165 20 0 0 9 2.5 0|.6|1000|0|a
(mortadela|salame|salchichas?|morcillas?|nduja|chorizo|fiambre|queso y fiambre)|320 16 3 1 27 10 0|.6|60|2|cxS
(jamon crudo|jamon serrano|carne curada)|240 29 .5 0 13 4.5 0|.5|15|2|cxS
(jamon|fetas? de jamon|rollitos de jamon)|120 19 1.5 1 4.5 1.5 0|.5|20|2|cxS
(panceta|tiras de grasa|fetas? de panceta)|420 13 1 0 41 14 0|.5|20|2|cxS
(cerdo|bondiola|lagarto|carre|costillas?)|210 18.5 0 0 15 5.3 0|1|200|0|cx
(cordero|paleta de cordero)|235 17.5 0 0 18 8 0|1|1000|0|c
(roast beef|paleta|lomo|carne|bife)|205 19.5 0 0 14 5.6 0|1|250|0|c
(vino|ron|whisky|moscato|cerveza|chorro de vino)|85 .1 2.6 .6 0 0 0|1|50|0|b
(cafe|te\\b)|2 .1 0 0 0 0 0|1|5|0|
margaritas de fondant|390 0 97 95 .5 0 0|1|5|2|z
salsa para pizza|45 1.5 8 5 1 .2 1.7|1.03|15|2|
agregados|0 0 0 0 0 0 0|1|0|2|`.trim().split('\n').map(l => { const p = []; let s = l; const cola = /\|([^|]*)\|([^|]*)\|([^|]*)\|([^|]*)\|([^|]*)$/.exec(l); return {re: new RegExp((/^\(/.test(l) ? '' : '\\b') + '(?:' + l.slice(0, cola.index) + ')'), v: cola[1].split(' ').map(Number), d: +cola[2], u: +cola[3], gl: +cola[4], m: cola[5], id: l.slice(0, 18)}; });
const nor = s => s.toLowerCase().replace(/ñ/g, 'n').normalize('NFD').replace(/[\u0300-\u036f]/g, '');
T.forEach(f => f.neg = f.v.every(x => x === 0));
const FR = {'½': .5, '¼': .25, '¾': .75, '⅓': 1/3, '⅔': 2/3, '⅛': .125, '⅙': 1/6, '⅜': .375};
const val = s => { const m = /^(\d+(?:[.,]\d+)?)?([½¼¾⅓⅔⅛⅙⅜])?$/.exec(s.trim()); return m ? (m[1] ? parseFloat(m[1].replace(',', '.')) : 0) + (FR[m[2]] || 0) : NaN; };
const N = '(?:\\d+(?:[.,]\\d+)?[½¼¾⅓⅔⅛⅙⅜]?|[½¼¾⅓⅔⅛⅙⅜])';
const CANT = new RegExp(`^(?:unos? |unas )?(${N})(?:\\s?(?:a|o|y|–|-)\\s?(${N}))?\\s*(.*)$`);
const ML = {cda: 15, cdas: 15, cdita: 5, cditas: 5, cdta: 5, taza: 240, tazas: 240, vaso: 200, vasos: 200, vasito: 100, tacita: 100, litro: 1000, litros: 1000, ml: 1, cc: 1};
const PZ = {feta: 20, fetas: 20, diente: 4, dientes: 4, cabeza: 40, cabezas: 40, pizca: .3, pizcas: .3, punado: 30, punados: 30, chorrito: 10, chorro: 15, sobre: 10, sobres: 10, rama: 2, ramas: 2, hoja: 0, hojas: 0, rebanada: 28, rebanadas: 28, rodaja: 15, rodajas: 15, cubito: 10, trocito: 10, trozo: 30, gotas: .3, atado: 60, atados: 60, bandeja: 220, bolsa: 250, pote: 250, bol: 200, tallo: 40, tallos: 40, lamina: 15, laminas: 15, tableta: 100, bastones: 20, barra: 100};
function busca(t) { let b, i = 1e9; for (const f of T) { const m = f.re.exec(t); if (m && m.index < i) { i = m.index; b = f; if (!i) break; } } return b; }
function pesa(orig, pesoTotal) {   // -> {f, g, sin (sin cantidad), opc}
  const opc = /\(opcional\)|si quieres/i.test(orig); let t = nor(orig).replace(/\((?:200|100) ml\)/g, '').replace(/\([^)]*\)/g, ' ').replace(/\s+/g, ' ').trim(), q = 0, resto = t;
  const m = CANT.exec(t); if (m) { const a = val(m[1]), b = m[2] ? val(m[2]) : NaN; q = isNaN(b) ? a : (a + b) / 2; resto = m[3]; }
  let mu = 0, tipo = ''; const p = /^(kg|g|gr|ml|cc|litros?|cdas?|cditas?|cdta|tazas?|vasos?|vasito|tacita)\b(?: colmadas?)?(?: de\b)? ?/.exec(resto);
  if (p && (q || /^(tacita|vasito)/.test(p[1]))) { q = q || 1; tipo = p[1]; resto = resto.slice(p[0].length); }
  let pz = null; if (!tipo) { const z = /^([a-z]+)\b/.exec(resto); if (z && z[1] in PZ) { pz = PZ[z[1]]; if (!q) q = /^(chorrito|punado|pizca|trocito|chorro)$/.test(z[1]) ? 1 : 0; } }
  const f = busca(resto); if (!f) return {f: null, t: orig, opc};
  if (/aceite.*(freir|fritura)/.test(t)) return {f, g: (pesoTotal || 0) * .08, frito: 1, opc};
  if (/(para|abundante para) (estirar|espolvorear|enharinar|el molde|pintar|enmantecar|rebozar|untar el molde)|para la (mesada|placa|fuente)/.test(t) && !tipo && !q) return {f, g: f.neg ? 0 : 12, opc};
  let g = 0;
  if (tipo === 'kg') g = q * 1000; else if (tipo === 'g' || tipo === 'gr') g = q; else if (tipo) g = q * ML[tipo] * (/crema|leche|yogur|puree?|aceite|jugo|agua/.test(resto) || tipo !== 'ml' ? f.d : f.d);
  else if (q) { let u = f.u; if (pz !== null) { u = pz || f.u; const r = resto; if (/^atado/.test(r) && /espinaca|acelga|puerro/.test(r)) u = 300; if (/^punado/.test(r) && f.d < .2) u = 12; if (/^hojas?/.test(r)) u = /repollo/.test(r) ? 40 : /lechuga/.test(r) ? 10 : /laurel/.test(r) ? 0 : 1; if (/^chorr/.test(r) && f.v[0] < 10) u = 20; if (/^sobre/.test(r) && /levadura/.test(r)) u = 10; if (/^(rebanada)/.test(r)) u = 28; if (/^pote/.test(r) || /^cabeza/.test(r)) u = /^pote/.test(r) ? f.u > 150 ? f.u : 250 : 40; if (/^bol/.test(r)) u = 150; if (/^tallo/.test(r)) u = 40; }
    if (/^paquetes?/.test(resto)) u = /acelga/.test(resto) ? 400 : 120;
    if (/\bgrandes?\b/.test(t) && pz === null && !/tortilla|obleas/.test(t)) u *= 1.3; if (/\b(chic[oa]s?|baby)\b/.test(t) && pz === null) u *= .65; g = q * u; }
  else if (/^media vaina|^medio |^media /.test(t)) g = f.u / 2;
  else return {f, g: f.neg || f.v[0] < 45 && f.d < .5 ? 0 : /^aceite/.test(resto) ? 14 : 0, sin: !f.neg && !/^aceite/.test(resto) && !(f.v[0] < 45 && f.d < .5), t: orig, opc};
  return {f, g, opc};
}
const TIP = {pastas: 330, carnes: 280, olla: 380, papas: 230, verduras: 230, mar: 280, masas: 180, pizzas: 250, panes: 80, picada: 110, dips: 40, conservas: 40, tortas: 110, tartas: 120, alfajores: 45, frio: 160, bombones: 30, budines: 75, merengues: 90, basicos: 40, salado: 150};
// revisadas a mano: los pasos nombran harina, pan o masa, pero la receta no lleva gluten
const LIBRES = new Set(['c5', 'c8', 'c93', 'c299', 'c314', 'c654', 'c720', 'c823', 'p110']);
// revisadas a mano: la lista del autor no incluye el bizcochuelo o la base
const CON = new Set(['p2551']);
// alérgenos que aparecen solo en los pasos o las notas
const PASO = {l: /queso|manteca|crema de leche|\bleche\b|yogur|ricota/, h: /huevo|\bclaras?\b|\byemas?\b|mayonesa/, n: /nuez(?! moscada)|nueces|almendra|avellana|pistach|pecan|frutos secos/, m: /\bmani\b|mantequilla de mani/, p: /pescado|\batun|anchoa|langostino|salmon/, s: /\bsoja\b/, e: /sesamo|tahini/, x: /jamon|panceta|cerdo|chorizo/};
const GLU = /granola|harina(?! de (arroz|maiz|almendra|coco|garbanzo|sorgo|mandioca))|enharin|pan rallado|panko|galletit|bizcoch|hojaldre|pionono|\bpan\b|\bfideos?\b|\bmasa\b|baguette|tostadas/;
function receta(r, libro) {
  let W = 0; const clave = libro + r.id, tot = Array(8).fill(0), marcas = new Set(), falta = [], mira = [], sin = [], con = [], ings = r.g.flatMap(g => g.i.map(i => [i[0], g.t]));
  let harina = false, gl = 0, nq = 0; const l0 = ings.map(([t]) => pesa(t)), base = l0.reduce((s, x) => s + (x.frito ? 0 : x.g || 0), 0);
  ings.forEach(([t, grupo]) => {
    const x = pesa(t, base); if (!x.f) { falta.push(t); return; }
    const f = x.f; [...f.m].forEach(c => marcas.add(c)); const tn = nor(t);
    // los ingredientes alternativos ("o pan pita") también cuentan para gluten, harinas y alergias
    tn.split(/ o | y |, /).slice(1).forEach(s => { const z = busca(s.trim()); if (z && !/^(a gusto|para|en |al |un |bien)/.test(s)) { [...z.m].forEach(c => marcas.add(c)); if (z.gl === 1) { gl = 1; con.push(t); } if (z.m.includes('H')) harina = true; } });
    if (f.gl === 1) { gl = 1; con.push(t); } if (f.gl === 2 && !f.neg) mira.push(t); if (f.neg && f.gl === 2 && /polvo de hornear|leudante|curry|condimento|especias/.test(tn)) mira.push(t);
    if (/sin (gluten|tacc)/.test(tn) && f.gl) { con.pop(); mira.push(t); }
    if (f.m.includes('H')) harina = true;
    if (/fritos?|crocante/.test(tn) && /cebolla/.test(tn)) mira.push(t);
    if (x.opc) return; const util = /para (servir|acompanar|decorar|terminar|cubrir)/.test(tn) || /servir|decorar|terminar|a gusto|ideas/i.test(nor(grupo));
    if (x.sin) { if (!util) sin.push(t); return; }
    if (!f.neg) nq++; W += x.g; f.v.forEach((v, i) => tot[i] += v * x.g / 100); if (f.m.includes('z')) tot[7] += f.v[3] * x.g / 100;
  });
  const pasos = nor(r.p.join(' ') + ' ' + (r.nota || '') + ' ' + r.n); if (gl !== 1 && !LIBRES.has(clave) && GLU.test(pasos.replace(/sin (harinas?|gluten|tacc)|harina de (almendras?|coco|maiz|arroz)|como (una )?masa|a masa|la masa|una masa|masa (pareja|homogenea|lisa)/g, ''))) { gl = 1; con.push('mira la preparación'); }
  if (CON.has(clave)) { gl = 1; harina = true; con.push('la base'); }
  const alerg = Object.keys(PASO).filter(k => !marcas.has(k) && PASO[k].test(pasos.replace(/leche (de|vegetal)[^.]*|crema de coco/g, ''))).join('');
  if (falta.length) mira.push(...falta);
  const conf = !nq || W < 40 || falta.length > 1 || sin.length > 1 && sin.length > nq * .2 || sin.length > 3 ? 0 : sin.length || falta.length ? 1 : 2;
  // cuántas porciones salen
  const y = nor(r.y || ''), tip = TIP[r.cat] || 200; let por = 0, est = 1, uni = ''; let m = /(\d+)(?: ?(?:–|-|a|o) ?(\d+))? (?:\w+ )?(porciones|personas|porcion|raciones)/.exec(y);
  if (m) { por = m[2] ? (+m[1] + +m[2]) / 2 : +m[1]; est = 0; if (W / por > 950 || W / por < 15) { por = 0; est = 1; } }
  else if ((m = /^(?:mas de |unas? )?(\d+)(?: ?(?:–|-|a) ?(\d+))? (?!kg|g\b|ml|cm|frasco|placa|molde|litro|pan(es)?\b|tarta|budin|fuente|bandeja|torta|copa grande)([a-z]+)/.exec(y))) { const n = m[2] ? (+m[1] + +m[2]) / 2 : +m[1], wu = W / n; if (wu < tip * 1.7) { const k = Math.max(1, Math.round(tip / wu)); por = n / k; uni = k === 1 ? '1 unidad' : k + ' unidades'; } }
  if (!por) por = Math.max(1, Math.round(W / tip), Math.round(tot[0] / (tip >= 180 ? 700 : 380)));
  return {conf: r.cat === 'conservas' ? 0 : conf, gl: gl === 1 ? 1 : mira.length ? 2 : 0, harina, marcas: [...marcas].join(''), alerg, fit: r.fit || r.cat === 'fitness' ? 1 : 0, W: Math.round(W), tot, por: Math.round(por * 10) / 10, est, uni, mira: [...new Set(mira)], sin, falta, con};
}
const red = n => Math.round(n * 10) / 10;
const compacta = (r, l) => { const x = receta(r, l); return [x.conf, x.gl, x.harina ? 1 : 0, x.marcas, x.alerg, x.W, x.por, x.est, x.uni, x.conf ? x.tot.map(red) : 0, x.mira, x.fit]; };
module.exports = {compacta, receta, pesa, busca, nor};
if (require.main === module) {
  const fs = require('fs'), p = require('path').resolve(__dirname, '../..') + '/', g = f => JSON.parse(/const RECETAS=(\[[\s\S]*?\]);\nconst IDEAS/.exec(fs.readFileSync(p + f + '/index.html', 'utf8').replace(/\r\n/g, '\n'))[1]);
  const R = [...g('recetario-cocina').map(r => ['c', r]), ...g('recetario-vintage').map(r => ['p', r])]; const L = R.map(([l, r]) => [l, r, receta(r, l)]);
  const fa = {}; L.forEach(([, r, n]) => r.cat !== 'conservas' && n.falta.forEach(t => fa[t] = 1)); console.log('sin reconocer', Object.keys(fa).join(' | '));
  for (const l of 'cp') { const x = L.filter(z => z[0] === l), c = k => x.filter(k).length; console.log(l, 'total', x.length, 'completas', c(z => z[2].conf === 2), 'parciales', c(z => z[2].conf === 1), 'sin cálculo', c(z => !z[2].conf), 'sin gluten', c(z => z[2].gl !== 1), 'sin harina', c(z => !z[2].harina)); }
  console.log('\nSIN GLUTEN'); L.filter(z => z[2].gl !== 1).forEach(([l, r, n]) => console.log(l + r.id, r.n, '«' + n.mira.join(', ').slice(0, 90) + '»'));
  const val = process.argv[3]; L.filter(z => val ? z[0] + z[1].id === val : 0).forEach(z => { console.log(z[1].n, z[2]); z[1].g.forEach(g => g.i.forEach(i => { const x = pesa(i[0], 500); console.log(' ', i[0], '→', x.f && x.f.id, x.g && Math.round(x.g), x.sin ? 'SIN' : ''); })); });
  module.exports.L = L;
}

window.NUTRICION=module.exports})();
