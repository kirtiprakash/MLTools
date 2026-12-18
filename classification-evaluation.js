"use strict";
(() => {
  const $ = id => document.getElementById(id);
  const all = selector => Array.from(document.querySelectorAll(selector));
  const divide = (n, d) => d ? n / d : null;
  const pct = n => n === null ? "—" : (100 * n).toLocaleString("en-GB", {maximumFractionDigits: 1}) + "%";
  const total = c => c.tp + c.tn + c.fp + c.fn;
  const metrics = c => window.MLApplied.metrics(c);
  const labels = {accuracy:"Accuracy", precision:"Precision", recall:"Recall", f1:"F1 score", specificity:"Specificity"};
  const denominators = {accuracy:["tn","fp","fn","tp"],precision:["tp","fp"],recall:["tp","fn"],f1:["tp","fp","fn"],specificity:["tn","fp"]};
  const cellNames = {tn:"True negative", fp:"False positive", fn:"False negative", tp:"True positive"};
  const cellVerb = {tn:"genuine emails correctly sent to the inbox", fp:"genuine emails wrongly flagged as spam (false alarms, or Type I errors)", fn:"spam emails left in the inbox (misses, or Type II errors)", tp:"spam emails correctly flagged"};
  let positives = 10, threshold = 50, metric = "precision", pickedCell = null;
  let countsAt = [], activePanel;
  const activities = all(".activity");
  const navLinks = all(".activity-nav a");

  // Make a reproducible teaching inbox. Sample each class at evenly spaced quantiles.
  // At 1% prevalence and cutoff 50 the example has 8 hits and 12 false alarms.
  const MC_BOARD = {"actual":[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],"scores":{"Baseline":[0.372434018,0.372434018,0.372434018,0.372434018,0.372434018,0.372434018,0.372434018,0.372434018,0.372434018,0.372434018,0.372434018,0.372434018,0.372434018,0.372434018,0.372434018,0.372434018,0.372434018,0.372434018,0.372434018,0.372434018,0.372434018,0.372434018,0.372434018,0.372434018,0.372434018,0.372434018,0.372434018,0.372434018,0.372434018,0.372434018,0.372434018,0.372434018,0.372434018,0.372434018,0.372434018,0.372434018,0.372434018,0.372434018,0.372434018,0.372434018,0.372434018,0.372434018,0.372434018,0.372434018,0.372434018,0.372434018,0.372434018,0.372434018,0.372434018,0.372434018,0.372434018,0.372434018,0.372434018,0.372434018,0.372434018,0.372434018,0.372434018,0.372434018,0.372434018,0.372434018,0.372434018,0.372434018,0.372434018,0.372434018,0.372434018,0.372434018,0.372434018,0.372434018,0.372434018,0.372434018,0.372434018,0.372434018,0.372434018,0.372434018,0.372434018,0.372434018,0.372434018,0.372434018,0.372434018,0.372434018,0.372434018,0.372434018,0.372434018,0.372434018,0.372434018,0.372434018,0.372434018,0.372434018,0.372434018,0.372434018,0.372434018,0.372434018,0.372434018,0.372434018,0.372434018,0.372434018,0.372434018,0.372434018,0.372434018,0.372434018,0.372434018,0.372434018,0.372434018,0.372434018,0.372434018,0.372434018,0.372434018,0.372434018,0.372434018,0.372434018,0.372434018,0.372434018,0.372434018],"Logistic":[0.976376619,0.999997033,0.998557582,0.986953255,0.548098256,0.977942425,0.999998583,0.673662156,0.999999975,0.05709607,0.999999533,0.516458427,0.999997522,0.999398952,0.999987857,0.999970462,0.999978727,0.999962489,0.997622637,0.999998871,0.993547942,0.998393473,0.99997662,0.999999894,0.998868921,0.999999882,0.942619307,0.886929421,0.999996862,0.999999944,0.99999968,0.999916749,0.966363405,0.933534503,0.999999986,0.643558688,0.994487027,0.669347603,0.948121166,0.709827354,0.953679201,0.999651747,0.024189535,0.003783717,0.294311958,0.004763224,6.5257e-05,0.000101701,0.00039543,0.001383581,0.001191628,2.0407e-05,0.055774794,0.007051115,0.008535425,0.28723436,0.009763632,3.889e-06,7.3325e-05,0.002464339,0.095517295,0.001618192,0.194404873,0.584489238,0.066022172,0.007611673,0.009594241,0.002673612,0.001042349,0.001098245,0.017840015,0.049662192,0.002389145,0.000746292,0.012621544,0.000260038,0.000135389,0.000311268,0.000107153,0.002140485,0.007886187,0.002907758,0.00047111,0.582288149,0.001702549,0.040463299,0.000317699,0.002653066,0.078684695,0.112535753,2.2488e-05,4.1598e-05,0.000399452,0.000788507,0.000241052,0.000951058,0.032737551,0.162720614,0.000334045,0.035906341,1.3923e-05,0.334091772,0.248544764,0.088586953,0.002929547,0.000252025,0.000447228,0.003120621,0.062116747,0.023138225,0.262125399,0.005605301,0.673311943],"KNN (5)":[1.0,1.0,1.0,1.0,0.4,0.6,1.0,0.6,1.0,0.4,1.0,0.4,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,0.8,1.0,1.0,1.0,1.0,1.0,0.8,0.4,1.0,1.0,1.0,1.0,1.0,1.0,1.0,0.4,1.0,0.8,0.8,0.6,0.6,1.0,0.0,0.0,0.2,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.8,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.4,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.2,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.2,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.2,0.0,0.2,0.2,0.2,0.0,0.2,0.0,0.0,0.0,0.0,0.4,0.0,0.2],"SVM":[0.922662346,0.990094473,0.977451338,0.927296229,0.582692314,0.889346714,0.991196589,0.6977436,0.749282355,0.694473811,0.989024809,0.523719047,0.977326145,0.936803613,0.983906059,0.996315272,0.995562681,0.997183757,0.990110752,0.994953795,0.933745903,0.972948919,0.990071871,0.975792162,0.98179005,0.995391053,0.862060668,0.731832821,0.996612693,0.968024579,0.995657637,0.996499722,0.947393048,0.843563927,0.93143458,0.389696785,0.969634871,0.749588568,0.671249902,0.618294758,0.862547572,0.993208462,0.05330735,0.010541262,0.140045947,0.014013192,0.01088172,0.005699391,0.160029338,0.003061248,0.012715197,0.029053518,0.31042193,0.0129778,0.019051589,0.149464909,0.015362164,0.067234052,0.058396187,0.00810215,0.324206067,0.008386322,0.237412764,0.170854431,0.045148166,0.009043116,0.017227384,0.015862769,0.005988981,0.00866412,0.047981233,0.075126409,0.008578219,0.006411918,0.024305597,0.015979856,0.062809785,0.004313271,0.006015685,0.056259736,0.01791366,0.005539787,0.005201234,0.336284747,0.007794056,0.064009818,0.012083351,0.013346262,0.068945105,0.047060715,0.007249986,0.037654094,0.011399668,0.024692583,0.045225803,0.060878336,0.058297161,0.094557243,0.010221741,0.026146167,0.47099831,0.196400531,0.344534735,0.030529242,0.007104657,0.474777705,0.005558339,0.023866046,0.102433902,0.200164639,0.132247444,0.01267843,0.239915116],"Tree":[1.0,1.0,1.0,1.0,0.019417476,1.0,1.0,0.0,1.0,1.0,1.0,0.019417476,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,1.0,0.75,1.0,0.0,0.019417476,0.019417476,1.0,1.0,0.019417476,0.019417476,0.019417476,0.019417476,0.019417476,0.019417476,0.666666667,0.019417476,0.019417476,0.019417476,0.0,0.019417476,0.019417476,0.019417476,0.019417476,0.019417476,0.019417476,0.019417476,0.019417476,0.019417476,0.0,0.019417476,0.019417476,0.019417476,0.019417476,0.019417476,0.019417476,0.019417476,0.019417476,0.019417476,0.019417476,0.019417476,0.019417476,0.019417476,0.019417476,0.019417476,0.019417476,0.019417476,0.019417476,0.019417476,0.019417476,0.75,0.019417476,0.0,0.019417476,0.019417476,0.019417476,0.019417476,0.019417476,0.019417476,0.019417476,0.019417476,0.019417476,0.019417476,0.019417476,0.019417476,0.019417476,0.019417476,0.019417476,0.019417476,0.019417476,0.019417476,0.019417476,0.666666667,0.019417476,0.019417476,0.019417476,0.019417476,0.019417476,0.019417476,0.019417476],"Forest":[0.99,1.0,0.88,0.74,0.66,0.87,1.0,0.695,0.96,0.9,1.0,0.43,1.0,0.975,0.995,1.0,0.99,1.0,1.0,0.995,0.93,0.98,1.0,0.995,1.0,1.0,0.97,0.62,1.0,1.0,1.0,1.0,0.88,0.96,0.98,0.665,0.98,0.71,0.65,0.385,0.78,1.0,0.04,0.0,0.115,0.0,0.01,0.0,0.065,0.01,0.005,0.005,0.54,0.005,0.01,0.08,0.005,0.0,0.065,0.015,0.575,0.025,0.46,0.105,0.03,0.0,0.015,0.015,0.01,0.0,0.025,0.13,0.0,0.0,0.015,0.01,0.005,0.0,0.0,0.02,0.01,0.0,0.0,0.315,0.0,0.34,0.005,0.015,0.065,0.015,0.0,0.01,0.0,0.01,0.01,0.005,0.075,0.445,0.0,0.27,0.04,0.31,0.23,0.005,0.0,0.11,0.0,0.01,0.12,0.16,0.22,0.005,0.315]},"spam":[26,28,58,63,65,65,69,77,79,93],"genuine":[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,4,4,4,4,4,4,4,4,4,4,4,4,4,4,4,4,4,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,7,7,7,7,7,7,7,7,7,7,7,7,7,7,7,7,7,7,7,7,7,7,7,7,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,9,9,9,9,9,9,9,9,9,9,9,9,9,9,9,9,9,9,9,9,9,10,10,10,10,10,10,10,10,10,10,10,10,10,10,10,10,10,10,10,10,10,10,10,11,11,11,11,11,11,11,11,11,11,11,11,11,11,11,11,12,12,12,12,12,12,12,12,12,12,12,12,12,12,12,12,12,12,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,13,14,14,14,14,14,14,14,14,14,14,14,14,14,14,14,15,15,15,15,15,15,15,15,15,15,15,15,15,15,15,15,15,15,15,15,15,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,16,17,17,17,17,17,17,17,17,17,17,17,17,17,17,17,17,17,17,17,17,17,17,17,18,18,18,18,18,18,18,18,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,19,20,20,20,20,20,20,20,20,20,20,20,20,20,20,20,20,21,21,21,21,21,21,21,21,21,21,21,21,21,21,21,21,21,21,22,22,22,22,22,22,22,22,22,22,22,22,22,22,22,22,22,22,22,22,22,22,22,22,22,23,23,23,23,23,23,23,23,23,23,23,23,23,23,23,23,23,23,23,23,23,23,23,23,24,24,24,24,24,24,24,24,24,24,24,24,24,24,25,25,25,25,25,25,25,25,25,25,25,25,25,25,25,25,26,26,26,26,26,26,26,26,26,26,26,26,26,26,26,26,26,26,27,27,27,27,27,27,27,27,27,27,27,27,27,27,27,27,27,27,27,27,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,28,29,29,29,29,29,29,29,29,29,29,29,29,29,29,29,29,29,29,29,29,29,29,29,29,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,30,31,31,31,31,31,31,31,31,31,31,31,31,31,31,31,31,31,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,33,33,33,33,33,33,33,33,33,33,33,33,33,33,33,33,33,33,33,33,34,34,34,34,34,34,34,34,34,34,34,34,34,34,34,34,34,34,34,35,35,35,35,35,35,35,35,35,35,35,35,35,35,35,35,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,36,37,37,37,37,37,37,37,37,37,37,37,37,37,37,37,37,37,37,37,37,37,37,37,37,37,37,37,38,38,38,38,38,38,38,38,38,38,38,38,38,38,38,38,38,38,38,38,38,38,38,38,39,39,39,39,39,39,39,39,39,39,39,39,39,39,39,39,39,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,40,41,41,41,41,41,41,41,41,41,41,41,41,41,41,41,41,41,41,41,41,41,41,41,41,41,41,41,42,42,42,42,42,42,42,42,42,42,42,42,42,42,42,42,42,42,42,42,42,42,42,42,42,42,42,43,43,43,43,43,43,43,43,43,43,43,43,43,43,43,43,43,43,43,44,44,44,44,44,44,44,44,44,44,44,44,44,44,44,44,44,44,44,44,44,45,45,45,45,45,45,45,45,45,45,45,45,45,45,45,45,45,45,45,45,45,45,46,46,46,46,46,46,46,46,46,46,46,46,46,46,46,46,46,47,47,47,47,47,47,47,47,47,47,47,47,47,47,47,47,47,47,47,47,47,47,47,47,47,48,48,48,48,48,48,48,48,48,48,48,48,48,48,48,48,48,48,48,48,48,49,49,49,49,49,49,49,49,49,49,49,49,49,49,49,49,49,49,49,62,62,63,64,65,66,72,80,88,89,90,92]},
  MC_PROB = [0.022274683013560566, 0.25851329763328285, 0.024209513269208942, 0.02530105485308055, 0.04585274629480418, 0.007687274489233271, 0.10899013277314253, 0.004704256087814753, 0.0730143117840579, 0.1253432891123746, 0.08341142307120636, 0.003455724934266629, 0.006591791344933758, 0.026530164948081955, 0.016524486805634158, 0.004018198855498503, 0.04108239688301075, 0.14183825938895117, 0.030320777502737494, 0.05445173978975571, 0.0652933337516484, 0.018945569200735323, 0.013360968860126176, 0.022426698016525977, 0.0356359788811733, 0.005583526319607339, 0.03927181974701334, 0.025002548746045204, 0.14120435168312698, 0.012135423465521829, 0.14547537494760787, 0.016216433000883813, 0.030784395969955358, 0.009150475186447682, 0.06289404753745223, 0.9325184550681757, 0.007594959449240234, 0.018977922473177332, 0.04074118144694478, 0.08421271987800029, 0.02547318542402466, 0.05165628619482078, 0.05365141752942008, 0.010287998906725783, 0.025908516024813255, 0.23460903133424238, 0.0029976295994008926, 0.0046717951156038315, 0.10130195392693056, 0.004696119860082876, 0.006695087945826833, 0.0843469470431497, 0.018688683057340862, 0.06330532336445083, 0.06107398119851035, 0.053828302427765456, 0.09528694506161911, 0.08475079466498513, 0.6604348341119666, 0.0814384260126408, 0.003565229021817441, 0.09956861991435846, 0.04891341492580645, 0.022503085171097642, 0.02504498144320626, 0.6697321396463615, 0.011505787166617305, 0.040133821276209035, 0.021383520545120098, 0.018688683057340862, 0.040133821276209035, 0.9898828896842649, 0.2605186163487823, 0.0029976295994008926, 0.011505787166617305, 0.1108619527160152, 0.09102674230264786, 0.004067217341751421, 0.0349843173317781, 0.6949905604790219, 0.09786649144942737, 0.004181507354304131, 0.005740179483173081, 0.011505787166617305, 0.0747998383734682, 0.009229657904469333, 0.10932838790516049, 0.003503973411848935, 0.004802992012388499, 0.0992571958089792, 0.03047456050811767, 0.1253432891123746, 0.012538027750625043, 0.01846671277035669, 0.0021972269171504524, 0.03249073385566777, 0.005790023995166944, 0.0852919872656537, 0.021936321730056874, 0.014408254211424271, 0.03469191795571844, 0.009166257701474891, 0.04040268061491762, 0.07360508108606191, 0.12307302857297653, 0.21199164873621543, 0.044873655041545835, 0.019173182917829365, 0.015510584558170473, 0.006313089634543451, 0.07103823278660232, 0.024791433846172495, 0.04716380676124819, 0.03309753987430228, 0.04047016455630758, 0.005147245976243242, 0.5236205580888565, 0.02814990163396974, 0.014211999042644191, 0.018848833588376024, 0.017305217664926025, 0.00307128798929112, 0.09817402773168277, 0.0745594695642729, 0.897860552637315, 0.8825799829946057, 0.10516581238698779, 0.013874872704137235, 0.9842412917790195, 0.061675131033415855, 0.0019390089945949555, 0.07126812385734349, 0.011745593294044981, 0.02204854680521567, 0.019469772025967415, 0.012516513039866672, 0.09262212500715346, 0.07012550199939867, 0.029964868553116267, 0.9116329220821778, 0.0168382923624036, 0.0030080433992250256, 0.8986552901897285, 0.6240817398914048, 0.008764546476374046, 0.16943937928511574, 0.07012550199939867, 0.7233235533214696, 0.015510584558170473, 0.005535449584210632, 0.23680224152144091, 0.43955606996304464, 0.015510584558170473, 0.2682984429269226, 0.032545450803982, 0.04226310110978991, 0.005760065888049686, 0.26761612644550453, 0.039403270092507124, 0.04040268061491762, 0.026040521586168968, 0.008526064184046587, 0.9320793550114544, 0.004239846019081098, 0.02269516681777605, 0.01901032992457746, 0.07207816143063496, 0.040000035277172746, 0.004819647343081534, 0.041013935682073906, 0.010323477286618197, 0.9842951528391833, 0.062383458012287396, 0.022236836868737217, 0.05365141752942008, 0.9843488327371263, 0.021166235704827126, 0.5866966039862611, 0.004687997638050665, 0.08066120195097193, 0.011505787166617305, 0.07103823278660232, 0.03587583303810843, 0.014042438614853579, 0.12307302857297653, 0.11069063122922077, 0.0012194064180101856, 0.01186734175676655, 0.09059594925321585, 0.06228180547328957, 0.005911413357814932, 0.013874872704137235, 0.007647575346671656, 0.022350564230749936, 0.005720361340322344, 0.05436226246333656, 0.12458257665350161, 0.013522413494555897, 0.0866587008843282, 0.03249073385566777, 0.007594959449240234, 0.029763313205399464, 0.012324513746099252, 0.054183723403630174, 0.07443955165707221, 0.03973374439378969, 0.0030028319985401734, 0.012219107217643197, 0.018977922473177332, 0.008886255232431872, 0.008794817883885031, 0.010648279522430784, 0.2082392436244901, 0.040809206736091126, 0.05445173978975571, 0.046697060271071594, 0.05599424105328902, 0.024498789208716235, 0.011565281161162217, 0.007349898898993977, 0.019436596868735032, 0.003185172199451024, 0.9818064943457516, 0.008794817883885031, 0.04787224838659989, 0.24027719237999887, 0.16010659025264906, 0.004018198855498503, 0.00880999242413881, 0.033602145010964084, 0.006535090036671667, 0.015563789913478107, 0.06679855436416485, 0.021419946197914604, 0.9219722830819772, 0.18333788900957035, 0.046388339855478335, 0.008855671913083597, 0.0163277935388726, 0.09619035247610672, 0.0164962457812446, 0.6584819307467642, 0.015805445207351648, 0.005573877869956117, 0.0022787747840168583, 0.19208786679514916, 0.022274683013560566, 0.019469772025967415, 0.9672199055120576, 0.6935138545811261, 0.009103289004551143, 0.010077648563156558, 0.018816696163619483, 0.029166501663271584, 0.07336824716234187, 0.7509485928999037, 0.08461598421856921, 0.019940092233277223, 0.04524784820670756, 0.1631704054099231, 0.054183723403630174, 0.034056910414274416, 0.08832925896376678, 0.1670058354408829, 0.015995948313891395, 0.06465934736706477, 0.018752582464356203, 0.0843469470431497, 0.02702875963612804, 0.008067800226443917, 0.9959238258436532, 0.0814384260126408, 0.05338711798518355, 0.048832568393068675, 0.007337220642131164, 0.060874818201191255, 0.010164772175708244, 0.008840419395134377, 0.047713948652684024, 0.06956056347877261, 0.9935068935877024, 0.018688683057340862, 0.010502693301427023, 0.010077648563156558, 0.010907874530078444, 0.033264923122833204, 0.007452110857896935, 0.039337492261252355, 0.004203290086565487, 0.012495034780264279, 0.022772447097434187, 0.03249073385566777, 0.008659407571285622, 0.05636311149871741, 0.07023899761518747, 0.3048984468039211, 0.006614608464764973, 0.0546311109712811, 0.016161033189215575, 0.010703387537246476],
  MC_ACTUAL = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 1, 0, 1, 0, 0, 0, 0, 0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 0, 0, 1, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 1, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 1, 0, 1, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 1, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
  function buildInbox() {
    const spamScores = [26,42,59,67,74,79,82,87,93,97];
    const pos = Array(100).fill(0), neg = Array(100).fill(0);
    const negatives = 1000 - positives;
    for (let i = 0; i < positives; i++) {
      const q = (i + 0.5) / positives;
      pos[spamScores[Math.floor(q * spamScores.length)]]++;
    }
    const genuineLowShare = 978 / 990;
    for (let i = 0; i < negatives; i++) {
      const q = (i + 0.5) / negatives;
      const score = q < genuineLowShare
        ? 1 + Math.floor(49 * Math.pow(q / genuineLowShare, 2.7))
        : 52 + Math.floor(44 * (q - genuineLowShare) / (1 - genuineLowShare));
      neg[score]++;
    }
    // Match the supplied, seeded Chapter 11 scores at 1%. Other mixes use the quantile simulator.
    if(positives===10){
      pos.fill(0);neg.fill(0);
      MC_BOARD.spam.forEach(v=>pos[v]++);
      MC_BOARD.genuine.forEach(v=>neg[v]++)
    }
    countsAt = Array(101);
    let tp = 0, fp = 0;
    for (let t = 100; t >= 0; t--) {
      tp += pos[t] || 0;
      fp += neg[t] || 0;
      countsAt[t] = {tp, fp, fn:positives - tp, tn:negatives - fp};
    }
    const ctx = $("inbox-map").getContext("2d");
    ctx.clearRect(0, 0, 500, 140);
    for (let i = 0; i < 1000; i++) {
      ctx.fillStyle = (i * 343 + 17) % 1000 < positives ? "#d71920" : "#8caac6";
      ctx.fillRect(i % 50 * 10 + 1, Math.floor(i / 50) * 7, 7, 4.6);
    }
    $("spam-count").textContent = positives;
    $("genuine-count").textContent = negatives;
  }
  function explainMetric(c) {
    switch (metric) {
      case "accuracy": return ["How many emails went to the right place?", "Count correct decisions in both classes, then divide by all emails.", c.tp + c.tn, total(c)];
      case "precision": return ["How many flagged emails really were spam?", "Open the flagged folder. The outlined cells contain every email in it.", c.tp, c.tp + c.fp];
      case "recall": return ["How much of the actual spam did we catch?", "Start with every spam email, including the ones left in the inbox. Recall is also called sensitivity.", c.tp, c.tp + c.fn];
      case "f1": return ["How well does the filter balance precision and recall?", "F1 is their harmonic mean. Its count formula gives each hit double weight and counts each error once.", 2 * c.tp, 2 * c.tp + c.fp + c.fn];
      case "specificity": return ["How many genuine emails got through?", "Start with every genuine email. Specificity counts the share delivered to the inbox.", c.tn, c.tn + c.fp];
    }
  }
  const metricButtons = Object.keys(labels).map(key => {
    const button = document.createElement("button");
    button.className = "metric-choice";
    button.type = "button";
    button.innerHTML = "<span>" + labels[key] + "</span><strong></strong>";
    button.addEventListener("click", () => {metric = key; pickedCell = null; renderInbox();});
    $("metric-choices").append(button);
    return [key, button];
  });
  const cells = all("[data-cell]");
  cells.forEach(button => button.addEventListener("click", () => {
    pickedCell = button.dataset.cell;
    renderInbox();
  }));
  function renderInbox() {
    const c = countsAt[threshold], values = metrics(c);
    for (const button of cells) {
      const key = button.dataset.cell;
      button.querySelector("strong").textContent = c[key];
      button.classList.toggle("counted", denominators[metric].includes(key));
      button.setAttribute("aria-pressed", key === pickedCell);
      button.setAttribute("aria-label", cellNames[key] + ", " + c[key] + " " + cellVerb[key]);
    }
    $("matrix-reading").textContent = pickedCell
      ? cellNames[pickedCell] + " · " + c[pickedCell] + " of 1,000 decisions. This cell counts " + cellVerb[pickedCell] + "."
      : "The filter caught " + c.tp + " of " + positives + " spam emails and wrongly flagged " + c.fp + " genuine emails.";
    for (const [key, button] of metricButtons) {
      button.querySelector("strong").textContent = pct(values[key]);
      button.setAttribute("aria-pressed", key === metric);
    }
    const [question, why, numerator, denominator] = explainMetric(c);
    $("metric-question").textContent = question;
    $("metric-why").textContent = denominator ? why : "There are no flagged emails to check. Precision is undefined when its denominator is zero.";
    $("metric-math").textContent = denominator ? numerator + " / " + denominator + " = " + pct(values[metric]) : "0 / 0 · undefined";
  }
  function setThreshold(value) {
    threshold = Number(value);
    for (const id of ["cutoff", "curve-cutoff"]) {
      $(id).value = threshold;
      $(id + "-value").textContent = threshold;
    }
    renderInbox();
    renderCurve(); chapterBill();
  }
  for (const id of ["cutoff", "curve-cutoff"]) $(id).addEventListener("input", event => setThreshold(event.target.value));
  $("share").addEventListener("change", event => {positives = Number(event.target.value); buildInbox(); setThreshold(threshold);});
  $("baseline").addEventListener("click", () => {metric = "accuracy"; pickedCell = null; setThreshold(100);});
  $("reset-inbox").addEventListener("click", () => {
    positives = 10; $("share").value = 10; metric = "precision"; pickedCell = null;
    buildInbox(); setThreshold(50);
  });

  // Use normal-deviate axes for DET. Approximate the standard normal CDF,
  // then invert it on the visible interval (0.1% to 99.9%) by bisection.
  function normalCDF(x) {
    const z = Math.abs(x), t = 1 / (1 + 0.2316419 * z);
    const tail = Math.exp(-z*z/2) / Math.sqrt(2*Math.PI) * t *
      (0.319381530 + t * (-0.356563782 + t * (1.781477937 + t * (-1.821255978 + t * 1.330274429))));
    return x < 0 ? tail : 1 - tail;
  }
  function detScale(p) {
    if (p <= .001) return 0;
    if (p >= .999) return 1;
    let lo = -3.0902323, hi = 3.0902323;
    for (let i=0; i<23; i++) {
      const mid = (lo+hi)/2;
      if (normalCDF(mid) < p) lo = mid; else hi = mid;
    }
    return ((lo+hi)/2 + 3.0902323) / 6.1804646;
  }
  function rocArea(points) {
    let area = 0;
    for (let i=1; i<points.length; i++) {
      const [x0,y0] = points[i-1], [x1,y1] = points[i];
      area += (x1-x0)*(y0+y1)/2;
    }
    return area;
  }
  function equalError(points) {
    for (let i=1; i<points.length; i++) {
      const [x0,y0] = points[i-1], [x1,y1] = points[i];
      const d0 = x0-y0, d1 = x1-y1;
      if (d0 === 0) return x0;
      if (d1 >= 0) return x0 + (-d0)/(d1-d0)*(x1-x0);
    }
    return null;
  }
  function curvePoint(c, kind) {
    const tpr = c.tp / positives, fpr = c.fp / (1000 - positives);
    if (kind === "pr") return [tpr, divide(c.tp, c.tp+c.fp)];
    if (kind === "det") return [fpr, c.fn / positives];
    return [fpr, tpr];
  }
  const curveConfig = {
    roc:{title:"Receiver operating characteristic (ROC)", x:"False positive rate", y:"True positive rate (recall)", guide:"Move towards the upper left to catch more spam while flagging fewer genuine emails.", ref:"Dashed line · random ranking"},
    pr:{title:"Precision–recall curve", x:"Recall", y:"Precision", guide:"Move towards the upper right to catch more spam while keeping the flagged folder accurate.", ref:"Dashed line · spam share"},
    det:{title:"Detection error trade-off (DET)", x:"False alarm rate", y:"Miss rate", guide:"Lower values on both axes mean fewer mistakes. The scale spreads out small error rates. Values below 0.1% or above 99.9% sit on the chart edges.", ref:"Dashed line · equal error rates"}
  };
  const f = n => Number(n.toFixed(2));
  function drawCurve(kind, points, selected, base, target = "chart-ink") {
    const det = kind === "det", cfg = curveConfig[kind];
    const scale = det ? detScale : n => n;
    const x = n => f(78 + 414*scale(n)), y = n => f(276 - 251*scale(n));
    const ticks = det ? [.001,.01,.1,.5,.9,.99,.999] : [0,.25,.5,.75,1];
    let art = '<g font-family="Arial,sans-serif" font-size="12" fill="#5b6678">';
    for (const t of ticks) {
      const px = x(t), py = y(t);
      art += '<path stroke="#d9dde4" fill="none" d="M'+px+' 25V276 M78 '+py+'H492"/>';
      art += '<text x="'+px+'" y="296" text-anchor="middle">'+pct(t)+'</text><text text-anchor="end" x="69" y="'+(py+4)+'">'+pct(t)+'</text>';
    }
    const ref = kind === "pr" ? 'M78 '+y(base)+'H492' : 'M78 276L492 25';
    art += '<path d="'+ref+'" stroke="#6f8299" stroke-width="2" stroke-dasharray="5 4" fill="none"/>';
    const path = points.map(([a,b],i)=>(i ? 'L' : 'M')+x(a)+' '+y(b)).join(' ');
    if (target === "sim-roc-ink") {
      art += '<path d="'+path+' L492 276 Z" fill="#8caac6" opacity=".32"/>';
      art += '<path d="M78 '+y(selected[1])+'H'+x(selected[0])+'V276" fill="none" stroke="#d71920" stroke-width="1.8" stroke-dasharray="4 4"/>';
    }
    art += '<path d="'+path+'" stroke="#102a56" stroke-width="3.3" stroke-linejoin="round" fill="none"/>';
    if (selected[1] !== null) art += '<circle cx="'+x(selected[0])+'" cy="'+y(selected[1])+'" r="6.5" fill="#c7a64b" stroke="#071a3d" stroke-width="2"/>';
    art += '<g fill="#102a56" font-size="14" font-weight="bold"><text x="285" y="327" text-anchor="middle">'+cfg.x+'</text><text transform="translate(18 151) rotate(-90)" text-anchor="middle">'+cfg.y+'</text></g></g>';
    $(target).innerHTML = art;
  }
  function renderCurve() {
    const kind = $("curve-type").value, cfg = curveConfig[kind];
    const points = countsAt.slice().reverse().map(c => curvePoint(c,kind));
    const selected = curvePoint(countsAt[threshold],kind), base = positives/1000;
    $("curve-title").textContent = cfg.title;
    $("curve-guide").textContent = cfg.guide;
    $("reference-key").textContent = cfg.ref;
    let stat, value, reason;
    if (kind === "roc") {
      stat = "Area under the ROC curve (AUC)"; value = rocArea(points).toFixed(3);
      reason = "The chance a random spam email outranks a random genuine one, with half credit for tied scores. Random ranking averages 0.5.";
    } else if (kind === "pr") {
      stat = "Average precision"; let ap=0,last=0; for(const [r,p] of points){if(p!==null){ap+=(r-last)*p;last=r;}} value=ap.toFixed(3);
      reason = "AP sums recall increments times precision. Random-selection precision baseline is "+pct(base)+".";
    } else {
      stat = "Equal error rate (EER)"; value = pct(equalError(points));
      reason = "The rate where the miss rate equals the false alarm rate, interpolated between adjacent cutoffs if needed.";
    }
    $("curve-stat-name").textContent = stat; $("curve-stat-value").textContent = value; $("curve-stat-why").textContent = reason;
    const defined = points.filter(p => p[1] !== null);
    drawCurve(kind, defined, selected, base);
    const read = selected[1] === null ? "No emails are flagged. Recall is 0% and precision is undefined, so this cutoff has no plotted point." :
      "At cutoff " + threshold + ", " + cfg.x.toLowerCase() + " is " + pct(selected[0]) + " and " + cfg.y.toLowerCase() + " is " + pct(selected[1]) + ".";
    $("curve-reading").textContent = read;
    $("chart-desc").textContent = cfg.title + ". " + read;
    renderOperating();
  }
  function renderOperating(){
    if(!$("ev-operating-out"))return;
    const cs=countsAt.slice().reverse(), base=positives/1000, roc=cs.map(c=>curvePoint(c,"roc")), pr=cs.map(c=>curvePoint(c,"pr")), det=cs.map(c=>curvePoint(c,"det"));
    for(const [kind,ps,id] of [["roc",roc,"ev-roc-small"],["pr",pr,"ev-pr-small"],["det",det,"ev-det-small"]])drawCurve(kind,ps.filter(p=>p[1]!==null),curvePoint(countsAt[threshold],kind),base,id);
    let ap=0,last=0,area=0,prev=[0,1];for(const p of pr){if(p[1]===null)continue;ap+=(p[0]-last)*p[1];last=p[0];area+=(p[0]-prev[0])*(p[1]+prev[1])/2;prev=p;}
    const limit=Number($("ev-max-fpr").value)/100,req=Number($("ev-min-recall").value)/100;
    let partial=0;for(let i=1;i<roc.length;i++){let [x0,y0]=roc[i-1],[x1,y1]=roc[i];if(x0>=limit)break;if(x1===x0)continue;let u=Math.min(x1,limit);partial+=(u-x0)*(y0+y0+(y1-y0)*(u-x0)/(x1-x0))/2;}
    let maxR=Math.max(...roc.filter(p=>p[0]<=limit+1e-12).map(p=>p[1])),maxP=Math.max(...pr.filter(p=>p[0]>=req&&p[1]!==null).map(p=>p[1]));
    $("ev-operating-out").textContent="AP "+ap.toFixed(3)+" · trapezoidal PR area "+area.toFixed(3)+" · raw partial ROC area "+partial.toFixed(4)+" (area / FPR width "+(partial/limit).toFixed(3)+") · best attainable recall at FPR limit "+pct(maxR)+" · best precision at required recall "+pct(maxP)+".";
    for(const id of ["ev-max-fpr","ev-min-recall"])$(id+"-v").textContent=$(id).value;
  }
  for(const id of ["ev-max-fpr","ev-min-recall"])$(id).addEventListener("input",renderOperating);
  $("curve-type").addEventListener("change", renderCurve);

  // Use integer hundredths so a score equal to the cutoff is always flagged.
  // This small example is independent of the prevalence and threshold in the large lab.
  function initSimulator() {
    const {spam, genuine} = InboxExample;
    const decimal = score => (score / 100).toFixed(2);
    const count = t => {
      const tp = spam.filter(s => s >= t).length, fp = genuine.filter(s => s >= t).length;
      return {tp, fp, fn:spam.length-tp, tn:genuine.length-fp};
    };
    const point = c => [c.fp/genuine.length, c.tp/spam.length];
    const scores = [...spam, ...genuine].sort((a,b) => b-a);
    const points = [100, ...new Set(scores)].map(t => point(count(t)));
    const slider = $("sim-cutoff"), presets = all("[data-sim]");
    const area = rocArea(points).toFixed(2);
    $("sim-area").textContent = area;
    $("sim-mail").innerHTML = scores.map(s =>
      '<svg viewBox="0 0 30 23"><rect x="1" y="2" width="28" height="20" rx="3" fill="'+
      (spam.includes(s) ? '#d71920' : '#8caac6')+'"/><path d="M2 4L15 14L28 4" fill="none" stroke="#102a56" stroke-width="2"/></svg>'
    ).join("");

    // Show how the same area can be obtained by comparing each spam/genuine pair.
    let wins = 0;
    const rows = spam.map(s => {
      const pairs = genuine.map(g => {
        const win = s > g;
        if (win) wins++;
        return win ? '<td class="good" aria-label="Higher">✓</td>' : '<td aria-label="Lower">–</td>';
      }).join("");
      return '<tr><th scope="row">'+decimal(s)+'</th>'+pairs+'</tr>';
    });
    $("sim-pairs").insertAdjacentHTML("beforeend",
      '<thead><tr><th scope="col">Spam ↓</th>'+genuine.map(s => '<th scope="col">'+decimal(s)+'</th>').join("")+
      '</tr></thead><tbody>'+rows.join("")+'</tbody>');
    $("sim-wins").textContent = "Compare each spam email with each genuine one. Spam scores higher in "+wins+
      " of "+spam.length*genuine.length+" pairs, giving an AUC of "+area+". A random ranking averages 0.50.";

    function drawScores(t) {
      const x = score => 82 + 3.94*score, line = x(t);
      let art = '<g font-family="Arial,sans-serif" font-size="14" text-anchor="middle" fill="#344f49">'+
        '<rect x="82" y="24" width="394" height="124" fill="#f2f5f5"/>'+
        '<rect x="'+line+'" y="24" width="'+(476-line)+'" height="124" fill="#dce8f3"/>'+
        '<path d="M82 86H476" stroke="white" stroke-width="4"/>'+
        '<path d="M'+line+' 22V151" stroke="#a54722" stroke-width="2.5" stroke-dasharray="5 4"/>'+
        '<text x="'+line+'" y="16" font-weight="bold" fill="#8b3f24">'+decimal(t)+'</text>';
      const descriptions = [];
      for (const [name,group,y,positive] of [["Spam",spam,50,true],["Genuine",genuine,112,false]]) {
        art += '<text x="0" y="'+(y+5)+'" text-anchor="start" font-weight="bold">'+name+'</text>';
        for (const s of group) {
          const flagged = s >= t, correct = positive === flagged;
          const key = (correct ? "t" : "f") + (flagged ? "p" : "n");
          descriptions.push(name+" "+decimal(s)+", "+cellNames[key]);
          art += '<circle cx="'+x(s)+'" cy="'+y+'" r="12.7" stroke="white" stroke-width="1.5" fill="'+(correct ? '#102a56' : '#d71920')+'"/>'+
            '<text x="'+x(s)+'" y="'+(y+4)+'" fill="white" font-weight="bold" font-size="11">'+key.toUpperCase()+'</text>'+
            '<text x="'+x(s)+'" y="'+(y+28)+'" stroke="white" stroke-width="3" paint-order="stroke" font-size="12.5">'+decimal(s)+'</text>';
        }
      }
      $("sim-score-ink").innerHTML = art+'<text x="82" y="174" text-anchor="start">0.00 · Lower score</text>'+
        '<text x="476" y="174" text-anchor="end">Higher score · 1.00</text></g>';
      $("sim-score-desc").textContent = "Threshold "+decimal(t)+". "+descriptions.join(". ");
    }

    function update() {
      const t = Number(slider.value), c = count(t), current = point(c);
      $("sim-value").textContent = decimal(t);
      slider.setAttribute("aria-valuetext", decimal(t));
      presets.forEach(b => b.setAttribute("aria-pressed", Number(b.dataset.sim) === t));
      for (const key of Object.keys(c)) $("sim-"+key).textContent = c[key];
      const rate = (n,d) => d ? n+" / "+d+" = "+pct(n/d) : "Undefined (no flags)";
      $("sim-fpr").textContent = rate(c.fp,genuine.length);
      $("sim-tpr").textContent = rate(c.tp,spam.length);
      $("sim-precision").textContent = rate(c.tp,c.tp+c.fp);
      $("sim-accuracy").textContent = rate(c.tp+c.tn,scores.length);
      $("sim-decisions").textContent = "Caught "+c.tp+" of "+spam.length+" spam emails. Wrongly flagged "+c.fp+" of "+genuine.length+" genuine emails.";
      $("sim-roc-desc").textContent = "Receiver operating characteristic. At "+decimal(t)+", false positive rate is "+pct(current[0])+
        " and true positive rate is "+pct(current[1])+". Area under the curve is "+area+".";
      drawScores(t);
      drawCurve("roc",points,current,null,"sim-roc-ink");
    }
    slider.addEventListener("input", update);
    presets.forEach(button => button.addEventListener("click", () => {
      slider.value = button.dataset.sim;
      update();
    }));
    $("sim-print").addEventListener("click", () => {document.body.classList.add("ev-print-simulator"); try {window.print();} finally {document.body.classList.remove("ev-print-simulator");}});
    update();
  }

  const audio = [[8,1,1],[2,15,3],[1,4,65]], sounds = ["Alarm","Dog bark","Background"];
  function audioCounts(i) {
    const tp = audio[i][i], fn = audio[i].reduce((a,b)=>a+b,0)-tp;
    const fp = audio.reduce((s,row)=>s+row[i],0)-tp;
    return {tp,fn,fp,tn:100-tp-fn-fp};
  }
  function renderSounds() {
    const k = Number($("sound").value), c = audioCounts(k), m = metrics(c);
    $("sound-label").textContent = sounds[k] + " · one class versus the rest";
    $("sound-scores").textContent = pct(m.precision) + " precision";
    $("sound-reading").textContent = c.tp+" of "+(c.tp+c.fp)+" predictions of this sound were correct. The system caught "+c.tp+" of "+(c.tp+c.fn)+" actual recordings of this sound ("+pct(m.recall)+" recall). F1 is "+pct(m.f1)+".";
    let html = '<table class="sound-table"><thead><tr><th scope="col">Actual ↓</th>'+sounds.map(s=>'<th scope="col">'+s+'</th>').join('')+'</tr></thead><tbody>';
    audio.forEach((row,i) => {
      html += '<tr><th scope="row">'+sounds[i]+'</th>';
      row.forEach((n,j) => {
        const type = i===k && j===k ? "hit": i===k ? "miss": j===k ? "alarm":"";
        const note = {hit:"TP",miss:"FN",alarm:"FP"}[type] || "";
        html += '<td class="'+type+'">'+n+'<i>'+note+'</i></td>';
      });
      html += '</tr>';
    });
    $("sound-matrix").innerHTML = html+'</tbody></table>';
    const macroF1 = sounds.reduce((s,_,i)=>s+metrics(audioCounts(i)).f1,0)/sounds.length;
    $("averages").textContent = "The diagonal contains 8 + 15 + 65 = 88 correct decisions, so accuracy is 88%. When each recording has exactly one class and all classes are included, micro-averaged precision, recall and F1 also equal 88%. Macro-F1 gives each sound equal weight, yielding "+pct(macroF1)+". Weighted F1 weights each class by its support, yielding "+pct(sounds.reduce((s,_,i)=>s+metrics(audioCounts(i)).f1*audio[i].reduce((a,b)=>a+b,0),0)/100)+".";
  }
  $("sound").addEventListener("change", renderSounds);

  const questions = [
    {q:"One email in 1,000 is spam. You let all 1,000 through. What is your recall for spam?", a:["0%","99.9%","100%"], correct:0, why:"You caught 0 of 1 spam emails. Your accuracy is 999 / 1,000, but your recall is 0 / 1."},
    {q:"Your filter flags 20 messages and 8 are spam. Which calculation gives precision?", a:["8 / 10 = 80%","8 / 20 = 40%","20 / 1,000 = 2%"], correct:1, why:"Start with all 20 flagged messages. Only 8 belong in the spam folder."},
    {q:"A classroom screening example aims to miss as few positive cases as possible. Which metric directly measures the share of actual cases found?", a:["Specificity","Precision","Recall"], correct:2, why:"Recall counts the positive cases found out of all actual positive cases. Each missed case reduces it."},
    {q:"In the lecture’s KNN example, TP = 18, FN = 1, FP = 1 and TN = 11. What is specificity?", a:["18 / 19 ≈ 94.7%","11 / 12 ≈ 91.7%","29 / 31 ≈ 93.5%"], correct:1, why:"There are 12 actual negatives. The model correctly identified 11 of them, so specificity = TN / (TN + FP) = 11 / 12."},
    {q:"You lower the cutoff on the same scored emails. What must be true?", a:["Precision must rise","ROC AUC must rise","Recall stays the same or rises"], correct:2, why:"Every previously flagged email is still flagged. Lowering the cutoff can catch additional spam. ROC AUC describes the entire score ranking and stays the same."}
  ];
  let question = 0, score = 0, answered = false;
  function renderQuiz() {
    answered = false;
    const done = question === questions.length;
    $("quiz-progress").textContent = done ? "Practice complete" : "Question "+(question+1)+" of "+questions.length;
    $("quiz-choices").replaceChildren(); $("quiz-feedback").textContent = "";
    $("next-question").hidden = done; $("next-question").disabled = true;
    $("next-question").textContent = question===questions.length-1 ? "See my result →" : "Next question →";
    $("quiz-question").textContent = done ? "You answered "+score+" of "+questions.length+" correctly." : questions[question].q;
    if (done) return;
    const item = questions[question];
    item.a.forEach((answer,j) => {
      const button = document.createElement("button");
      button.type = "button"; button.textContent = answer; button.setAttribute("aria-pressed","false");
      button.addEventListener("click", () => {
        if (answered) return;
        answered = true;
        if (j===item.correct) score++;
        for (const choice of $("quiz-choices").children) choice.disabled = true;
        button.setAttribute("aria-pressed","true");
        $("quiz-feedback").textContent = (j===item.correct ? "Correct. " : "The answer is “"+item.a[item.correct]+"”. ") + item.why;
        $("next-question").disabled = false;
      });
      $("quiz-choices").append(button);
    });
  }
  $("next-question").addEventListener("click", () => {if (answered) {question++; renderQuiz(); $("quiz-question").focus();}});
  $("restart-quiz").addEventListener("click", () => {question=0; score=0; renderQuiz(); $("quiz-question").focus();});

  function showPanel() {
    const hash=location.hash.slice(1);
    activePanel=activities.some(s=>s.id===hash)?hash:"inbox";
    document.body.classList.remove("sim-active");
    for(const s of activities)s.hidden=false;
    for(const link of navLinks){if(link.hash===location.hash)link.setAttribute("aria-current","location");else link.removeAttribute("aria-current");}
    renderCurve();
  }
// Chapter 11. The score snapshots are generated by the accompanying Colab.
function chapterEleven(){
  const data = MC_BOARD, probability = MC_PROB, actual = MC_ACTUAL;
  const text=(key,v)=>{ $(key).textContent=v };
  const num=key=>Number($(key).value);
  const pc=x=>x==null?"—":(100*x).toFixed(2)+"%";
  function observe(ids,fn){
    for(const k of ids) $(k).addEventListener($(k).tagName==="SELECT"?"change":"input",fn);
    fn()
  }
  function summary(y,p,t){
    let tp=0,fp=0,fn=0,tn=0,loss=0;
    y.forEach((v,i)=>{
      if(v) p[i]>=t?tp++:fn++;
      else p[i]>=t?fp++:tn++;
      loss+=(v-p[i])**2
    });
    return {tp,fp,fn,tn,acc:(tp+tn)/y.length,rec:tp/(tp+fn),prec:divide(tp,tp+fp),
      bal:.5*(tp/(tp+fn)+tn/(tn+fp)),brier:loss/y.length}
  }
  const msgs=[["Headphones",92,1],["Cash reward",81,1],["Giveaway",72,0],["Prize",46,1],["Receipt",18,0],["Lunch",8,0]];
  const scores=msgs.map(v=>v[1]),yes=msgs.map(v=>v[2]);
  function small(){
    const t=num("mc-six"),c=summary(yes,scores,t);
    text("mc-sval",t);
    $("mc-emails").innerHTML=msgs.map(([name,v,y])=>{
      const on=v>=t;
      return '<div class="mc-mail '+(on?'mc-on ':'')+(+on!==y?'mc-wrong':'')+'"><b>'+v+'</b><span>'+name+'</span><span>'+(y?"Spam":"Genuine")+' · '+(on?'flag':'deliver')+'</span><strong>'+(on?(y?"Catch":"False alarm"):(y?"Miss":"Correct"))+'</strong></div>'
    }).join("");
    const n=c.tp+c.fp;
    text("mc-six-tally",n+" flagged · "+c.tp+" caught · "+c.fp+(c.fp===1?" false alarm · ":" false alarms · ")+c.fn+" missed · "+c.tn+" correctly delivered. Precision "+(n?pct(c.prec):"undefined")+" · Recall "+pct(c.rec)+".");
    const path=[[0,0]];let x=0,y=0;
    for(const q of yes){if(q)y++;else x++;path.push([x,y])}
    const pt=(x,y)=>(46+56*x)+","+(188-56*y);
    $("mc-roc").innerHTML='<path d="M46 20V188H214 M46 188L214 20" fill="none" stroke="#95a6ac" stroke-width="1.4"/><polyline stroke-width="3" stroke="#00695f" fill="none" points="'+path.map(q=>pt(...q)).join(' ')+'"/>'+path.map(([x,y],i)=>'<circle cx="'+(46+56*x)+'" cy="'+(188-56*y)+'" r="'+(i===n?6:3)+'" fill="'+(i===n?'#be4b0e':'#00695f')+'"/>').join('')+
      '<g fill="#16394a" font-size="12" text-anchor="middle"><text x="130" y="218">False positive rate</text><text transform="translate(14,105) rotate(-90)">Recall</text><text x="34" y="24">1</text><text x="35" y="201">0</text><text x="214" y="203">1</text></g>';
    text("mc-coord","ROC point ("+c.fp+"/3, "+c.tp+"/3) · AUC stays at 8/9.")
  }
  observe(["mc-six"],small);
  const first=$("mc-next");
  first.onclick=()=>{const t=num('mc-six');$("mc-six").value=scores.find(x=>x<t)??100;small()};
  $("mc-reset").onclick=()=>{$("mc-six").value=50;small()};
  function delivery(){
    const e=num("mc-late"),ma=(3+e)/4,rm=Math.sqrt((3+e*e)/4);
    text("mc-late-v",e+" min");
    text("mc-mae","MAE  ·  A "+ma.toFixed(2)+" min, B 2.25 min.   RMSE  ·  A "+rm.toFixed(2)+" min, B 2.29 min.");
    $("mc-bars").innerHTML=[["A · mean absolute",ma],["B · mean absolute",2.25],["A · root mean square",rm],["B · root mean square",Math.sqrt(21/4)]].map(([lab,val],i)=>'<div class="mc-row"><span>'+lab+'</span><div><i style="width:'+val*18+'%;background:'+(i%2?'#087669':'#365c92')+'"></i></div></div>').join('')
  }
  observe(["mc-late"],delivery);
  function audit(){
    const t=num("mc-audit")/100,c=summary(actual,probability,t);
    text("mc-audit-v",t.toFixed(2));
    text("mc-file", (c.tp+c.fp)+" flags · "+c.tp+(c.tp===1?" catch · ":" catches · ")+c.fp+(c.fp===1?" false alarm · ":" false alarms · ")+c.fn+(c.fn===1?" miss · ":" misses · ")+c.tn+" correct deliveries. Precision "+(c.prec===null?'undefined':pc(c.prec))+" · Recall "+pc(c.rec)+".");
    const k=num("mc-price");
    text("mc-price-v",k.toFixed(1));
    $("mc-policy").innerHTML=[["Stored filter at "+t.toFixed(2),c.tp,c.fp],["Deliver all",0,0],["Random example",4,31],["Linear SVM",22,2],["Shallow tree",20,1]].map(([nm,h,f])=>'<tr><th scope="row">'+nm+'</th><td>'+h+'</td><td>'+f+'</td><td>'+(35-h)+'</td><td>'+(k*(35-h)+f).toFixed(1)+'</td></tr>').join('');
    text("mc-840","Email 840 is genuine. At 0.9672 it "+(t<=.9672199055?"is a false alarm.":"reaches the inbox."))
  }
  observe(["mc-audit","mc-price"],audit);
  $("mc-restore").onclick=()=>{$("mc-price").value=1;$("mc-audit").value=50;audit()};
  const names=Object.keys(data.scores);
  for(const id of ["mc-a","mc-b"]){
    names.forEach(n=>{
      const button=document.createElement("button");
      button.type="button";button.textContent=n;
      button.onclick=()=>{$(id).value=n;comparison()};
      $(id).append(button)
    });
    $(id).value=id==="mc-a"?"KNN (5)":"Logistic"
  }
  function comparison(){
    const k=num("mc-price2"), t=num("mc-prob")/100;
    text("mc-prob-v",t.toFixed(2));text("mc-price2-v",k.toFixed(1));
    const rows=names.map(nm=>({nm,...summary(data.actual,data.scores[nm],t)}));
    $("mc-bench").innerHTML=rows.map(v=>'<tr><th scope="row">'+v.nm+'</th><td>'+v.fn+'</td><td>'+v.fp+'</td><td>'+pc(v.acc)+'</td><td>'+pc(v.bal)+'</td><td>'+v.brier.toFixed(4)+'</td><td>'+(v.fp+k*v.fn).toFixed(1)+'</td></tr>').join('');
    const a=$("mc-a").value,b=$("mc-b").value;
    for(const id of ["mc-a","mc-b"]) for(const btn of $(id).children)btn.setAttribute("aria-pressed",String(btn.textContent===$(id).value));
    const c=[0,0,0,0],orig=[];
    data.actual.forEach((y,i)=>{
      const left=+(+(data.scores[a][i]>=t)!==y),right=+(+(data.scores[b][i]>=t)!==y);
      c[2*left+right]++;
      if(left!==right)orig.push((i+1)+" · "+(left?b:a)+" correct")
    });
    const bill=nm=>{const r=rows.find(v=>v.nm===nm);return (r.fp+k*r.fn).toFixed(1)};
    text("mc-pairbill",a===b?"":"Penalty points · "+a+" "+bill(a)+" / "+b+" "+bill(b)+". Lower is better.");
    text("mc-detail",a===b?"Pick two different rules to see the disagreements.":c[0]+" both right · "+c[3]+" both wrong. "+a+" alone gets "+c[1]+" right and "+b+" alone gets "+c[2]+" right. Switching to "+b+" changes accuracy by "+((c[2]-c[1])*100/113).toFixed(2)+" percentage points.");
    text("mc-rows",orig.join("   /   ")||"No disagreements at this threshold.");
  }
  observe(["mc-price2","mc-prob"],comparison);
  for(const [id,a,b] of [["mc-tie","Logistic","Forest"],["mc-pair","KNN (5)","Logistic"]]){
    $(id).onclick=()=>{$("mc-a").value=a;$("mc-b").value=b;$("mc-prob").value=50;$("mc-price2").value=1;comparison()}
  }
  for(const bt of document.querySelectorAll("[data-mc-cut]")){
    bt.onclick=()=>{positives=10;$("share").value="10";metric="precision";pickedCell=null;buildInbox();setThreshold(bt.dataset.mcCut)}
  }
  $("mc-miss").addEventListener("input",chapterBill);
  chapterBill()
}
function chapterBill(){
  const k=Number($("mc-miss").value),c=countsAt[threshold];
  $("mc-miss-v").textContent=k.toFixed(1);
  $("mc-bill").textContent=(positives===10?"Chapter inbox":"Alternative mix")+" · "+(c.tp+c.fp)+" flags. At cutoff "+threshold+", "+c.fp+(c.fp===1?" false alarm + ":" false alarms + ")+c.fn+(c.fn===1?" miss × ":" misses × ")+k+" = "+(c.fp+k*c.fn).toFixed(1)+" points. Delivering everything costs "+(positives*k).toFixed(1)+".";
}

  buildInbox(); setThreshold(50); chapterEleven(); renderSounds(); renderQuiz(); initSimulator(); showPanel(false);
  window.addEventListener("hashchange", showPanel);
})();
