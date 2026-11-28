/**
 * Mana Rythu Calculation Engine
 * Pure math functions and formatting helpers
 */
const Calculators = {
  // Format Indian Currency: ₹12,34,567.89
  formatCurrency(num) {
    if (isNaN(num) || num === null) return "₹0.00";
    const isNegative = num < 0;
    const absVal = Math.abs(num);
    const fixed = absVal.toFixed(2);
    const parts = fixed.split('.');
    let intPart = parts[0];
    const decPart = '.' + parts[1];

    if (intPart.length > 3) {
      const lastThree = intPart.substring(intPart.length - 3);
      const remaining = intPart.substring(0, intPart.length - 3);
      const formattedRemaining = remaining.replace(/\B(?=(\d{2})+(?!\d))/g, ',');
      intPart = formattedRemaining + ',' + lastThree;
    }
    return (isNegative ? "-₹" : "₹") + intPart + decPart;
  },

  // 1. Tractor Rental
  calcTractor({ mode, hours, minutes, startMeter, endMeter, hourlyRate, advance, extra }) {
    let totalHours = 0;
    let labelDuration = "";

    if (mode === "duration") {
      const h = parseFloat(hours) || 0;
      const m = parseFloat(minutes) || 0;
      totalHours = h + (m / 60.0);
      labelDuration = `${h} hrs ${m} mins (${totalHours.toFixed(2)} hrs)`;
    } else {
      const start = parseFloat(startMeter) || 0;
      const end = parseFloat(endMeter) || 0;
      totalHours = Math.max(0, end - start);
      labelDuration = `${totalHours.toFixed(2)} hrs (From ${start} to ${end})`;
    }

    const rate = parseFloat(hourlyRate) || 0;
    const adv = parseFloat(advance) || 0;
    const ext = parseFloat(extra) || 0;

    const baseAmount = totalHours * rate;
    const totalAmount = baseAmount + ext;
    const netPayable = Math.max(0, totalAmount - adv);

    return {
      totalHours: totalHours.toFixed(2),
      durationText: labelDuration,
      baseAmount,
      advance: adv,
      extra: ext,
      totalAmount,
      netPayable
    };
  },

  // 2. Land Measurement Converter
  // Base unit = Square Feet
  // 1 Acre = 43,560 sq ft
  // 1 Gunta = 1,089 sq ft (40 guntas = 1 acre)
  // 1 Cent = 435.6 sq ft (100 cents = 1 acre)
  // 1 Bigha (standard south/east) = 27,000 sq ft (~1.613 bigha = 1 acre)
  // 1 Sq Yard (Gaj) = 9 sq ft (4,840 sq yd = 1 acre)
  // 1 Sq Meter = 10.7639 sq ft
  convertLandArea(val, fromUnit) {
    const value = parseFloat(val) || 0;
    let sqFt = 0;

    switch (fromUnit) {
      case 'acres': sqFt = value * 43560; break;
      case 'guntas': sqFt = value * 1089; break;
      case 'cents': sqFt = value * 435.6; break;
      case 'bigha': sqFt = value * 27000; break;
      case 'sq_yards': sqFt = value * 9; break;
      case 'sq_feet': sqFt = value; break;
      case 'sq_meters': sqFt = value * 10.7639; break;
      default: sqFt = value;
    }

    return {
      acres: (sqFt / 43560).toFixed(4),
      guntas: (sqFt / 1089).toFixed(2),
      cents: (sqFt / 435.6).toFixed(2),
      bigha: (sqFt / 27000).toFixed(3),
      sq_yards: (sqFt / 9).toFixed(2),
      sq_feet: sqFt.toFixed(2),
      sq_meters: (sqFt / 10.7639).toFixed(2)
    };
  },

  calcLandDimensions(length, width, unit) {
    const l = parseFloat(length) || 0;
    const w = parseFloat(width) || 0;
    const area = l * w;
    let fromUnit = 'sq_feet';
    if (unit === 'yards') fromUnit = 'sq_yards';
    if (unit === 'meters') fromUnit = 'sq_meters';
    return this.convertLandArea(area, fromUnit);
  },

  // 3. JCB & Heavy Equipment
  calcJCB({ mode, hours, minutes, days, dailyRate, hourlyRate, advance, fuelCharges }) {
    let totalWorkHours = 0;
    let baseAmount = 0;
    let durationText = "";

    const adv = parseFloat(advance) || 0;
    const fuel = parseFloat(fuelCharges) || 0;

    if (mode === 'daily') {
      const d = parseFloat(days) || 0;
      const rate = parseFloat(dailyRate) || 0;
      baseAmount = d * rate;
      durationText = `${d} Day(s)`;
    } else {
      const h = parseFloat(hours) || 0;
      const m = parseFloat(minutes) || 0;
      const rate = parseFloat(hourlyRate) || 0;
      totalWorkHours = h + (m / 60.0);
      baseAmount = totalWorkHours * rate;
      durationText = `${h} hrs ${m} mins (${totalWorkHours.toFixed(2)} hrs)`;
    }

    const totalAmount = baseAmount + fuel;
    const netPayable = Math.max(0, totalAmount - adv);

    return {
      durationText,
      baseAmount,
      advance: adv,
      fuel,
      totalAmount,
      netPayable
    };
  },

  // 4. Tractor Area Billing
  calcTractorArea({ acres, guntas, ratePerAcre, advance, extraCharges }) {
    const a = parseFloat(acres) || 0;
    const g = parseFloat(guntas) || 0;
    const rate = parseFloat(ratePerAcre) || 0;
    const adv = parseFloat(advance) || 0;
    const ext = parseFloat(extraCharges) || 0;

    // 40 guntas = 1 acre
    const totalAcres = a + (g / 40.0);
    const baseAmount = totalAcres * rate;
    const totalAmount = baseAmount + ext;
    const netPayable = Math.max(0, totalAmount - adv);

    return {
      totalAcres: totalAcres.toFixed(3),
      acreInput: a,
      guntaInput: g,
      ratePerAcre: rate,
      baseAmount,
      extraCharges: ext,
      advance: adv,
      totalAmount,
      netPayable
    };
  },

  // 5. Crop Value & Yield
  calcCropValue({ numberOfBags, weightPerBag, wastagePerBag, pricePerQuintal, otherDeductions }) {
    const bags = parseInt(numberOfBags) || 0;
    const grossBagWeight = parseFloat(weightPerBag) || 0;
    const wastage = parseFloat(wastagePerBag) || 0;
    const priceQuintal = parseFloat(pricePerQuintal) || 0;
    const otherDed = parseFloat(otherDeductions) || 0;

    const grossWeightKg = bags * grossBagWeight;
    const totalWastageKg = bags * wastage;
    const netWeightKg = Math.max(0, grossWeightKg - totalWastageKg);
    const totalQuintals = netWeightKg / 100.0; // 1 quintal = 100 kg

    const grossRevenue = totalQuintals * priceQuintal;
    const netRevenue = Math.max(0, grossRevenue - otherDed);

    return {
      numberOfBags: bags,
      grossWeightKg: grossWeightKg.toFixed(2),
      totalWastageKg: totalWastageKg.toFixed(2),
      netWeightKg: netWeightKg.toFixed(2),
      totalQuintals: totalQuintals.toFixed(2),
      pricePerQuintal: priceQuintal,
      grossRevenue,
      otherDeductions: otherDed,
      netRevenue
    };
  },

  // 6. Bag Weight
  calcBagWeightEqual({ numberOfBags, weightPerBag }) {
    const bags = parseInt(numberOfBags) || 0;
    const weight = parseFloat(weightPerBag) || 0;
    const totalWeight = bags * weight;
    const quintals = totalWeight / 100.0;

    return {
      totalBags: bags,
      totalWeightKg: totalWeight.toFixed(2),
      avgWeightKg: weight.toFixed(2),
      totalQuintals: quintals.toFixed(2)
    };
  },

  calcBagWeightVaried(weightsArray) {
    const validWeights = weightsArray.map(w => parseFloat(w)).filter(w => !isNaN(w) && w > 0);
    const count = validWeights.length;
    const totalWeight = validWeights.reduce((acc, curr) => acc + curr, 0);
    const avg = count > 0 ? (totalWeight / count) : 0;
    const quintals = totalWeight / 100.0;

    return {
      totalBags: count,
      totalWeightKg: totalWeight.toFixed(2),
      avgWeightKg: avg.toFixed(2),
      totalQuintals: quintals.toFixed(2)
    };
  },

  // 7. Interest Calculator (Vaddi Lekka)
  calcInterest({ principal, type, rupeeRate, annualRate, durationType, startDate, endDate, years, months, days, freq }) {
    const P = parseFloat(principal) || 0;
    let totalDays = 0;
    let totalMonths = 0;
    let effectiveAnnualRate = 0;

    if (type === 'village') {
      // Village rate: e.g. ₹2 per ₹100 per month = 2 * 12 = 24% annual
      const r = parseFloat(rupeeRate) || 0;
      effectiveAnnualRate = r * 12;
    } else {
      effectiveAnnualRate = parseFloat(annualRate) || 0;
    }

    if (durationType === 'dates') {
      const s = new Date(startDate);
      const e = new Date(endDate);
      const diffTime = e.getTime() - s.getTime();
      totalDays = Math.max(0, Math.floor(diffTime / (1000 * 60 * 60 * 24)));
      totalMonths = totalDays / 30.4375; // average days in month
    } else {
      const y = parseFloat(years) || 0;
      const m = parseFloat(months) || 0;
      const d = parseFloat(days) || 0;
      totalDays = (y * 365) + (m * 30.4375) + d;
      totalMonths = (y * 12) + m + (d / 30.4375);
    }

    const durationYears = totalDays / 365.0;
    let interest = 0;

    if (type === 'compound') {
      const n = parseInt(freq) || 12; // 12=monthly, 4=quarterly, 1=yearly
      const rDec = effectiveAnnualRate / 100.0;
      const amount = P * Math.pow(1 + (rDec / n), n * durationYears);
      interest = amount - P;
    } else {
      // Simple Interest
      interest = (P * effectiveAnnualRate * durationYears) / 100.0;
    }

    const totalAmount = P + interest;

    return {
      principal: P,
      effectiveRate: effectiveAnnualRate.toFixed(2),
      durationDays: Math.round(totalDays),
      durationMonths: totalMonths.toFixed(1),
      durationYears: durationYears.toFixed(2),
      totalInterest: interest,
      totalAmount
    };
  },

  // 8. EMI Calculator
  calcEMI({ loanAmount, annualRate, tenureMonths }) {
    const P = parseFloat(loanAmount) || 0;
    const rate = parseFloat(annualRate) || 0;
    const n = parseInt(tenureMonths) || 1;

    if (P <= 0 || n <= 0) return { emi: 0, totalInterest: 0, totalPayment: 0 };

    let emi = 0;
    if (rate === 0) {
      emi = P / n;
    } else {
      const r = (rate / 12) / 100;
      emi = (P * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
    }

    const totalPayment = emi * n;
    const totalInterest = totalPayment - P;

    return {
      principal: P,
      monthlyEMI: emi,
      totalInterest,
      totalPayment,
      tenureMonths: n
    };
  },

  // 9. SIP / Kisan Savings
  calcSIP({ monthlyInvestment, annualReturn, years }) {
    const P = parseFloat(monthlyInvestment) || 0;
    const rAnnual = parseFloat(annualReturn) || 0;
    const y = parseFloat(years) || 0;
    const n = y * 12;

    const investedAmount = P * n;
    if (P <= 0 || y <= 0) return { investedAmount: 0, wealthGain: 0, maturityValue: 0 };

    let maturityValue = 0;
    if (rAnnual === 0) {
      maturityValue = investedAmount;
    } else {
      const i = (rAnnual / 12) / 100;
      maturityValue = P * ((Math.pow(1 + i, n) - 1) / i) * (1 + i);
    }

    const wealthGain = maturityValue - investedAmount;

    return {
      investedAmount,
      wealthGain,
      maturityValue,
      months: n
    };
  },

  formatTime12h(timeStr) {
    if (!timeStr) return "";
    const parts = timeStr.split(':');
    if (parts.length < 2) return timeStr;
    let h = parseInt(parts[0], 10) || 0;
    const m = parts[1].padStart(2, '0');
    const ampm = h >= 12 ? 'PM' : 'AM';
    h = h % 12;
    if (h === 0) h = 12;
    return `${h}:${m} ${ampm}`;
  },

  // 10. Combine Harvester (వరి & పంట కోత మిషన్)
  calcHarvester({ mode, machineType, acres, guntas, ratePerAcre, startTime, endTime, hours, minutes, hourlyRate, advance, extraCharges, strawChopper, lang = 'te' }) {
    let baseAmount = 0;
    let durationText = "";
    let durationDetail = "";
    let totalAcres = 0;
    let totalHours = 0;

    const adv = parseFloat(advance) || 0;
    const ext = parseFloat(extraCharges) || 0;
    const straw = parseFloat(strawChopper) || 0;
    const isTe = lang === 'te';

    if (mode === 'time') {
      let h = 0;
      let m = 0;

      if (startTime && endTime) {
        const [sH, sM] = startTime.split(':').map(v => parseInt(v, 10) || 0);
        const [eH, eM] = endTime.split(':').map(v => parseInt(v, 10) || 0);
        const startMins = sH * 60 + sM;
        let endMins = eH * 60 + eM;
        if (endMins < startMins) {
          endMins += 24 * 60; // crossed midnight or 12hr rollover
        }
        const diffMins = Math.max(0, endMins - startMins);
        h = Math.floor(diffMins / 60);
        m = diffMins % 60;
        totalHours = diffMins / 60.0;

        const start12 = this.formatTime12h(startTime);
        const end12 = this.formatTime12h(endTime);

        if (isTe) {
          durationText = `${h} గం. ${m} నిమి. (${totalHours.toFixed(2)} గంటలు)`;
          durationDetail = `${start12} నుండి ${end12} వరకు (${h} గం. ${m} నిమి.)`;
        } else {
          durationText = `${h} hrs ${m} mins (${totalHours.toFixed(2)} hrs)`;
          durationDetail = `${start12} to ${end12} (${h} hrs ${m} mins)`;
        }
      } else {
        h = parseFloat(hours) || 0;
        m = parseFloat(minutes) || 0;
        totalHours = h + (m / 60.0);
        if (isTe) {
          durationText = `${h} గం. ${m} నిమి. (${totalHours.toFixed(2)} గంటలు)`;
        } else {
          durationText = `${h} hrs ${m} mins (${totalHours.toFixed(2)} hrs)`;
        }
        durationDetail = durationText;
      }

      const rate = parseFloat(hourlyRate) || 0;
      baseAmount = totalHours * rate;
    } else {
      const a = parseFloat(acres) || 0;
      const g = parseFloat(guntas) || 0;
      totalAcres = a + (g / 40.0);
      const rate = parseFloat(ratePerAcre) || 0;
      baseAmount = totalAcres * rate;
      if (isTe) {
        durationText = `${totalAcres.toFixed(3)} ఎకరాలు (${a} ఎక., ${g} గుం.)`;
      } else {
        durationText = `${totalAcres.toFixed(3)} Acres (${a} Ac, ${g} Guntas)`;
      }
      durationDetail = durationText;
    }

    const totalAmount = baseAmount + ext + straw;
    const netPayable = Math.max(0, totalAmount - adv);

    return {
      mode,
      machineType,
      durationText,
      durationDetail,
      totalHours,
      totalAcres: totalAcres.toFixed(3),
      baseAmount,
      extraCharges: ext,
      strawChopper: straw,
      advance: adv,
      totalAmount,
      netPayable
    };
  }
};
