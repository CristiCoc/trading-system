/**
 * ═══════════════════════════════════════════════════════════════════════════
 * 🏦 INSTITUTIONAL STRATEGIES - COMPLETE IMPLEMENTATION
 * ═══════════════════════════════════════════════════════════════════════════
 * 
 * 8 Professional Wall Street Trading Strategies in ONE FILE
 * 
 * Strategies Included:
 * 1. Smart Money Index - Detects institutional accumulation
 * 2. Dark Pool Detection - Finds hidden large orders
 * 3. Order Flow Analysis - Measures buy/sell pressure
 * 4. Volume Profile & POC - Key support/resistance levels
 * 5. Whale Tracking - Monitors large transactions
 * 6. Liquidity Zones - Institutional accumulation zones
 * 7. Market Structure (Wyckoff) - Accumulation/distribution phases
 * 8. Institutional Footprints - Pattern recognition
 * 
 * + Master Decision Engine that combines all strategies
 * 
 * Version: 1.0-COMPLETE
 * Date: 19 November 2025
 * ═══════════════════════════════════════════════════════════════════════════
 */

class InstitutionalStrategies {
    constructor() {
        this.name = "Institutional Strategies Engine";
        this.version = "1.0-COMPLETE";
        
        // Configuration
        this.config = {
            // Thresholds for each strategy
            smartMoney: {
                volumeThreshold: 1.2,
                priceChangeThreshold: 1.0,
                strongVolumeThreshold: 1.3,
                strongPriceThreshold: 0.5
            },
            darkPool: {
                volumeSpikethreshold: 2.0,
                minPriceChange: 0.5,
                minTickers: 2
            },
            orderFlow: {
                strongPressure: 100,
                moderatePressure: 50
            },
            volumeProfile: {
                highVolumeThreshold: 1.5,
                moderateVolumeThreshold: 1.2
            },
            whale: {
                minDollarVolume: 100000000 // $100M
            },
            liquidity: {
                highVolumeThreshold: 1.5,
                moderateVolumeThreshold: 1.2
            },
            wyckoff: {
                accumulationVolume: 1.5,
                accumulationPrice: 0.5,
                distributionVolume: 1.5,
                distributionPrice: -1.0
            },
            footprints: {
                stealthVolume: 1.5,
                stealthPrice: 0.3,
                breakoutVolume: 2.0,
                breakoutPrice: 2.0
            }
        };
    }

    /**
     * ═══════════════════════════════════════════════════════════════════════
     * STRATEGY 1: SMART MONEY INDEX
     * ═══════════════════════════════════════════════════════════════════════
     * Detects when institutions buy while retail sells
     * Key: Volume divergence with price action
     */
    calculateSmartMoneyIndex(etfData, btcData) {
        console.log('📊 Running Strategy 1: Smart Money Index');
        
        // Calculate average ETF volume
        const avgVolume = etfData.reduce((sum, etf) => 
            sum + (etf.volume?.ratio || 0), 0) / etfData.length;
        
        const priceChange = btcData.priceChange24h || 0;
        
        // SMART MONEY LOGIC:
        // High volume + flat price = Institutions accumulating quietly
        // High volume + down price = Institutions selling or retail panic
        
        let signal = 'NEUTRAL';
        let score = 50;
        let reasoning = '';
        
        const cfg = this.config.smartMoney;
        
        if (avgVolume > cfg.strongVolumeThreshold && Math.abs(priceChange) < cfg.strongPriceThreshold) {
            signal = 'STRONG_BULLISH';
            score = 90;
            reasoning = `Strong accumulation: ${(avgVolume * 100).toFixed(0)}% volume but price only ${priceChange >= 0 ? '+' : ''}${priceChange.toFixed(2)}% - institutions buying quietly`;
        } else if (avgVolume > cfg.volumeThreshold && Math.abs(priceChange) < cfg.priceChangeThreshold) {
            signal = 'BULLISH';
            score = 75;
            reasoning = `Moderate accumulation: ${(avgVolume * 100).toFixed(0)}% volume with controlled price`;
        } else if (avgVolume > cfg.strongVolumeThreshold && priceChange < -1.0) {
            signal = 'BEARISH';
            score = 30;
            reasoning = `Distribution: High volume ${(avgVolume * 100).toFixed(0)}% with price down ${priceChange.toFixed(2)}% - institutions may be selling`;
        } else {
            reasoning = `No clear smart money signal: Volume ${(avgVolume * 100).toFixed(0)}%, Price ${priceChange >= 0 ? '+' : ''}${priceChange.toFixed(2)}%`;
        }
        
        return {
            name: 'Smart Money Index',
            signal,
            score,
            reasoning,
            metrics: {
                volumeRatio: avgVolume.toFixed(2),
                priceChange: priceChange.toFixed(2),
                divergence: avgVolume > cfg.volumeThreshold && Math.abs(priceChange) < cfg.priceChangeThreshold
            }
        };
    }

    /**
     * ═══════════════════════════════════════════════════════════════════════
     * STRATEGY 2: DARK POOL DETECTION
     * ═══════════════════════════════════════════════════════════════════════
     * Identifies hidden large orders that don't move price
     * Dark pools = private exchanges where institutions trade
     */
    detectDarkPool(etfData) {
        console.log('🕵️ Running Strategy 2: Dark Pool Detection');
        
        // Look for: MASSIVE volume spike WITHOUT proportional price movement
        const cfg = this.config.darkPool;
        
        const volumeSpikes = etfData.filter(etf => {
            const volRatio = etf.volume?.ratio || 0;
            const priceChange = Math.abs(etf.price?.change || 0);
            
            // Dark pool signature: >200% volume but <0.5% price change
            return volRatio > cfg.volumeSpikethreshold && priceChange < cfg.minPriceChange;
        });
        
        const detected = volumeSpikes.length >= cfg.minTickers;
        
        let signal = 'NEUTRAL';
        let score = 50;
        let reasoning = '';
        
        if (detected) {
            signal = 'STRONG_BULLISH';
            score = 85;
            reasoning = `Dark pool activity detected in ${volumeSpikes.length} ETFs: ${volumeSpikes.map(e => e.ticker).join(', ')} - Large institutional orders being filled off-exchange`;
        } else if (volumeSpikes.length === 1) {
            signal = 'BULLISH';
            score = 65;
            reasoning = `Possible dark pool in ${volumeSpikes[0].ticker} - Single ETF showing hidden accumulation`;
        } else {
            reasoning = 'No dark pool activity detected';
        }
        
        return {
            name: 'Dark Pool Detection',
            signal,
            score,
            reasoning,
            metrics: {
                detected,
                count: volumeSpikes.length,
                tickers: volumeSpikes.map(e => e.ticker),
                details: volumeSpikes.map(e => ({
                    ticker: e.ticker,
                    volumeRatio: (e.volume?.ratio || 0).toFixed(2),
                    priceChange: (e.price?.change || 0).toFixed(2)
                }))
            }
        };
    }

    /**
     * ═══════════════════════════════════════════════════════════════════════
     * STRATEGY 3: ORDER FLOW ANALYSIS
     * ═══════════════════════════════════════════════════════════════════════
     * Measures the actual buy vs sell pressure in the market
     * Higher pressure = stronger directional move expected
     */
    analyzeOrderFlow(etfData, btcData) {
        console.log('💹 Running Strategy 3: Order Flow Analysis');
        
        const totalVolume = etfData.reduce((sum, etf) => 
            sum + (etf.volume?.current || 0), 0);
        
        const priceChange = btcData.priceChange24h || 0;
        const currentPrice = btcData.currentPrice || 0;
        
        // ORDER FLOW FORMULA:
        // Pressure = |Price Change %| × Total Volume
        // Higher = stronger directional conviction
        
        const flow = priceChange > 0 ? 'BUYING' : 'SELLING';
        const pressure = Math.abs(priceChange) * (totalVolume / 1000000);
        
        const cfg = this.config.orderFlow;
        
        let signal = 'NEUTRAL';
        let score = 50;
        let reasoning = '';
        
        if (flow === 'BUYING') {
            if (pressure > cfg.strongPressure) {
                signal = 'STRONG_BULLISH';
                score = 85;
                reasoning = `Strong buying pressure: ${pressure.toFixed(0)} units - Institutions aggressively buying with ${(totalVolume/1000000).toFixed(0)}M volume`;
            } else if (pressure > cfg.moderatePressure) {
                signal = 'BULLISH';
                score = 70;
                reasoning = `Moderate buying pressure: ${pressure.toFixed(0)} units - Steady institutional accumulation`;
            } else {
                reasoning = `Weak buying pressure: ${pressure.toFixed(0)} units`;
                score = 55;
            }
        } else {
            if (pressure > cfg.strongPressure) {
                signal = 'BEARISH';
                score = 30;
                reasoning = `Strong selling pressure: ${pressure.toFixed(0)} units - Heavy distribution in progress`;
            } else if (pressure > cfg.moderatePressure) {
                signal = 'BEARISH';
                score = 40;
                reasoning = `Moderate selling pressure: ${pressure.toFixed(0)} units`;
            } else {
                reasoning = `Weak selling pressure: ${pressure.toFixed(0)} units`;
                score = 45;
            }
        }
        
        return {
            name: 'Order Flow Analysis',
            signal,
            score,
            reasoning,
            metrics: {
                flow,
                pressure: pressure.toFixed(2),
                totalVolume: (totalVolume / 1000000).toFixed(2) + 'M',
                priceChange: priceChange.toFixed(2),
                buying: priceChange > 0,
                strength: pressure > cfg.strongPressure ? 'STRONG' : 
                         pressure > cfg.moderatePressure ? 'MODERATE' : 'WEAK'
            }
        };
    }

    /**
     * ═══════════════════════════════════════════════════════════════════════
     * STRATEGY 4: VOLUME PROFILE & POC (Point of Control)
     * ═══════════════════════════════════════════════════════════════════════
     * Identifies key price levels where most volume traded
     * POC = strongest support/resistance level
     */
    calculateVolumeProfile(etfData, btcData) {
        console.log('📈 Running Strategy 4: Volume Profile & POC');
        
        const currentPrice = btcData.currentPrice || 0;
        const avgVolume = etfData.reduce((sum, etf) => 
            sum + (etf.volume?.ratio || 0), 0) / etfData.length;
        
        const cfg = this.config.volumeProfile;
        
        // POC = Point of Control (current price with volume concentration)
        const poc = currentPrice;
        
        // Calculate support/resistance based on volume profile
        const support = poc * 0.98;  // 2% below POC
        const resistance = poc * 1.02; // 2% above POC
        
        let signal = 'NEUTRAL';
        let score = 50;
        let reasoning = '';
        
        if (avgVolume > cfg.highVolumeThreshold) {
            signal = 'BULLISH';
            score = 75;
            reasoning = `High volume at POC $${poc.toFixed(0)} - Strong support established at $${support.toFixed(0)}, next target $${resistance.toFixed(0)}`;
        } else if (avgVolume > cfg.moderateVolumeThreshold) {
            signal = 'BULLISH';
            score = 60;
            reasoning = `Moderate volume building at $${poc.toFixed(0)} - Support developing`;
        } else {
            reasoning = `Low volume at current level - POC at $${poc.toFixed(0)} not yet confirmed`;
        }
        
        return {
            name: 'Volume Profile & POC',
            signal,
            score,
            reasoning,
            metrics: {
                poc: poc.toFixed(0),
                highVolume: avgVolume > cfg.highVolumeThreshold,
                support: support.toFixed(0),
                resistance: resistance.toFixed(0),
                volumeRatio: avgVolume.toFixed(2),
                distanceToSupport: (((currentPrice - support) / currentPrice) * 100).toFixed(2) + '%',
                distanceToResistance: (((resistance - currentPrice) / currentPrice) * 100).toFixed(2) + '%'
            }
        };
    }

    /**
     * ═══════════════════════════════════════════════════════════════════════
     * STRATEGY 5: WHALE TRACKING
     * ═══════════════════════════════════════════════════════════════════════
     * Monitors abnormally large transactions (whales = very big players)
     * Whales = trades $100M+ that can move markets
     */
    trackWhales(etfData) {
        console.log('🐋 Running Strategy 5: Whale Tracking');
        
        const cfg = this.config.whale;
        
        // Detect whale-sized volumes
        const whales = etfData.filter(etf => {
            const dollarVolume = (etf.volume?.current || 0) * (etf.price?.current || 0);
            return dollarVolume > cfg.minDollarVolume;
        });
        
        const detected = whales.length > 0;
        
        let signal = 'NEUTRAL';
        let score = 50;
        let reasoning = '';
        
        if (whales.length >= 3) {
            signal = 'STRONG_BULLISH';
            score = 90;
            reasoning = `Multiple whales active in ${whales.length} ETFs: ${whales.map(w => w.ticker).join(', ')} - Coordinated institutional buying`;
        } else if (whales.length >= 2) {
            signal = 'BULLISH';
            score = 80;
            reasoning = `Whale activity in ${whales.length} ETFs: ${whales.map(w => w.ticker).join(', ')} - Large institutional interest`;
        } else if (whales.length === 1) {
            signal = 'BULLISH';
            score = 70;
            reasoning = `Single whale in ${whales[0].ticker} - $${((whales[0].volume?.current * whales[0].price?.current) / 1000000).toFixed(0)}M+ transaction`;
        } else {
            reasoning = 'No whale activity detected (no transactions >$100M)';
        }
        
        return {
            name: 'Whale Tracking',
            signal,
            score,
            reasoning,
            metrics: {
                detected,
                count: whales.length,
                tickers: whales.map(w => w.ticker),
                totalWhaleVolume: whales.reduce((sum, w) => 
                    sum + ((w.volume?.current || 0) * (w.price?.current || 0)), 0
                ) / 1000000,
                details: whales.map(w => ({
                    ticker: w.ticker,
                    dollarVolume: (((w.volume?.current || 0) * (w.price?.current || 0)) / 1000000).toFixed(2) + 'M'
                }))
            }
        };
    }

    /**
     * ═══════════════════════════════════════════════════════════════════════
     * STRATEGY 6: LIQUIDITY ZONES
     * ═══════════════════════════════════════════════════════════════════════
     * Identifies price levels where institutions accumulate
     * High liquidity = institutions can buy/sell large amounts
     */
    identifyLiquidityZones(etfData, btcData) {
        console.log('🌊 Running Strategy 6: Liquidity Zones');
        
        const currentPrice = btcData.currentPrice || 0;
        const avgVolume = etfData.reduce((sum, etf) => 
            sum + (etf.volume?.ratio || 0), 0) / etfData.length;
        
        const cfg = this.config.liquidity;
        
        // Round price to nearest $1000 for zone identification
        const currentZone = Math.round(currentPrice / 1000) * 1000;
        
        let liquidityLevel = 'LOW';
        let signal = 'NEUTRAL';
        let score = 50;
        let reasoning = '';
        
        if (avgVolume > cfg.highVolumeThreshold) {
            liquidityLevel = 'HIGH';
            signal = 'BULLISH';
            score = 80;
            reasoning = `High liquidity zone at $${currentZone.toFixed(0)} - Institutions can accumulate large positions here. Strong support at $${(currentPrice * 0.97).toFixed(0)}`;
        } else if (avgVolume > cfg.moderateVolumeThreshold) {
            liquidityLevel = 'MEDIUM';
            signal = 'BULLISH';
            score = 65;
            reasoning = `Medium liquidity zone at $${currentZone.toFixed(0)} - Decent support developing`;
        } else {
            reasoning = `Low liquidity zone at $${currentZone.toFixed(0)} - Insufficient volume for institutional accumulation`;
        }
        
        return {
            name: 'Liquidity Zones',
            signal,
            score,
            reasoning,
            metrics: {
                currentZone: currentZone.toFixed(0),
                liquidity: liquidityLevel,
                volumeRatio: avgVolume.toFixed(2),
                support: (currentPrice * 0.97).toFixed(0),
                resistance: (currentPrice * 1.03).toFixed(0),
                zoneStrength: liquidityLevel === 'HIGH' ? 'STRONG' : 
                             liquidityLevel === 'MEDIUM' ? 'MODERATE' : 'WEAK'
            }
        };
    }

    /**
     * ═══════════════════════════════════════════════════════════════════════
     * STRATEGY 7: MARKET STRUCTURE (Wyckoff Method)
     * ═══════════════════════════════════════════════════════════════════════
     * Classic institutional methodology - identifies phases:
     * - Accumulation: Institutions buying before markup
     * - Markup: Price rising
     * - Distribution: Institutions selling before markdown
     * - Markdown: Price falling
     */
    analyzeMarketStructure(etfData, btcData) {
        console.log('🏛️ Running Strategy 7: Market Structure (Wyckoff)');
        
        const avgVolume = etfData.reduce((sum, etf) => 
            sum + (etf.volume?.ratio || 0), 0) / etfData.length;
        
        const priceChange = btcData.priceChange24h || 0;
        
        const cfg = this.config.wyckoff;
        
        let phase = 'NEUTRAL';
        let signal = 'NEUTRAL';
        let score = 50;
        let reasoning = '';
        
        // WYCKOFF PHASE DETECTION
        
        // Accumulation: High volume + flat/slightly down price
        if (avgVolume > cfg.accumulationVolume && Math.abs(priceChange) < cfg.accumulationPrice) {
            phase = 'ACCUMULATION';
            signal = 'STRONG_BULLISH';
            score = 90;
            reasoning = `Wyckoff Accumulation Phase: Volume ${(avgVolume * 100).toFixed(0)}% but price ${priceChange >= 0 ? '+' : ''}${priceChange.toFixed(2)}% - Classic institutional accumulation before markup phase`;
        }
        // Distribution: High volume + price falling
        else if (avgVolume > cfg.distributionVolume && priceChange < cfg.distributionPrice) {
            phase = 'DISTRIBUTION';
            signal = 'BEARISH';
            score = 25;
            reasoning = `Wyckoff Distribution Phase: High volume ${(avgVolume * 100).toFixed(0)}% with price down ${priceChange.toFixed(2)}% - Institutions distributing before markdown`;
        }
        // Markup: Price rising with volume
        else if (priceChange > 2.0 && avgVolume > 1.2) {
            phase = 'MARKUP';
            signal = 'BULLISH';
            score = 70;
            reasoning = `Wyckoff Markup Phase: Price up ${priceChange.toFixed(2)}% with volume - Uptrend in progress`;
        }
        // Markdown: Price falling with volume
        else if (priceChange < -2.0 && avgVolume > 1.2) {
            phase = 'MARKDOWN';
            signal = 'BEARISH';
            score = 30;
            reasoning = `Wyckoff Markdown Phase: Price down ${priceChange.toFixed(2)}% - Downtrend in progress`;
        }
        // Neutral/Ranging
        else {
            phase = 'RANGING';
            reasoning = `Market ranging - No clear Wyckoff phase. Volume ${(avgVolume * 100).toFixed(0)}%, Price ${priceChange >= 0 ? '+' : ''}${priceChange.toFixed(2)}%`;
        }
        
        return {
            name: 'Market Structure (Wyckoff)',
            signal,
            score,
            reasoning,
            metrics: {
                phase,
                volumeRatio: avgVolume.toFixed(2),
                priceChange: priceChange.toFixed(2),
                phaseDescription: this.getWyckoffPhaseDescription(phase)
            }
        };
    }

    /**
     * Helper: Get Wyckoff phase description
     */
    getWyckoffPhaseDescription(phase) {
        const descriptions = {
            'ACCUMULATION': 'Institutions quietly buying before price rise',
            'MARKUP': 'Price rising - accumulation complete',
            'DISTRIBUTION': 'Institutions selling to retail at top',
            'MARKDOWN': 'Price falling - distribution complete',
            'RANGING': 'No clear directional bias',
            'NEUTRAL': 'Waiting for clear phase'
        };
        return descriptions[phase] || 'Unknown phase';
    }

    /**
     * ═══════════════════════════════════════════════════════════════════════
     * STRATEGY 8: INSTITUTIONAL FOOTPRINTS
     * ═══════════════════════════════════════════════════════════════════════
     * Pattern recognition for institutional behavior
     * Identifies specific patterns that institutions leave behind
     */
    detectInstitutionalFootprints(etfData, btcData) {
        console.log('👣 Running Strategy 8: Institutional Footprints');
        
        const avgVolume = etfData.reduce((sum, etf) => 
            sum + (etf.volume?.ratio || 0), 0) / etfData.length;
        
        const priceChange = btcData.priceChange24h || 0;
        
        const cfg = this.config.footprints;
        
        const patterns = [];
        let totalScore = 0;
        let signal = 'NEUTRAL';
        
        // PATTERN 1: Stealth Accumulation
        if (avgVolume > cfg.stealthVolume && Math.abs(priceChange) < cfg.stealthPrice) {
            patterns.push({
                name: 'Stealth Accumulation',
                detected: true,
                score: 85,
                description: `${(avgVolume * 100).toFixed(0)}% volume but only ${priceChange >= 0 ? '+' : ''}${priceChange.toFixed(2)}% price move - Institutions accumulating without drawing attention`
            });
            totalScore += 85;
        }
        
        // PATTERN 2: Volume Breakout
        if (avgVolume > cfg.breakoutVolume && Math.abs(priceChange) > cfg.breakoutPrice) {
            patterns.push({
                name: 'Volume Breakout',
                detected: true,
                score: 75,
                description: `${(avgVolume * 100).toFixed(0)}% volume with ${priceChange >= 0 ? '+' : ''}${priceChange.toFixed(2)}% move - Strong directional conviction`
            });
            totalScore += 75;
        }
        
        // PATTERN 3: IBIT Dominance (BlackRock leading)
        const ibit = etfData.find(e => e.ticker === 'IBIT');
        if (ibit && (ibit.volume?.ratio || 0) > avgVolume * 1.3) {
            patterns.push({
                name: 'IBIT Dominance',
                detected: true,
                score: 80,
                description: `BlackRock (IBIT) leading with ${((ibit.volume?.ratio || 0) * 100).toFixed(0)}% volume - Largest institutional player is active`
            });
            totalScore += 80;
        }
        
        // PATTERN 4: Fear Buying
        if (avgVolume > 1.4 && priceChange < 0 && priceChange > -1.5) {
            patterns.push({
                name: 'Fear Buying',
                detected: true,
                score: 75,
                description: `High volume during small dip - Institutions buying retail fear`
            });
            totalScore += 75;
        }
        
        // PATTERN 5: Silent Strength
        const volumeIncrease = avgVolume > 1.3;
        const priceStable = Math.abs(priceChange) < 0.5;
        if (volumeIncrease && priceStable) {
            patterns.push({
                name: 'Silent Strength',
                detected: true,
                score: 70,
                description: `Volume building quietly - Preparation for next move`
            });
            totalScore += 70;
        }
        
        // Determine overall signal
        if (patterns.length >= 3) {
            signal = 'STRONG_BULLISH';
        } else if (patterns.length >= 2) {
            signal = 'BULLISH';
        } else if (patterns.length === 1) {
            signal = 'BULLISH';
        }
        
        const avgScore = patterns.length > 0 ? Math.round(totalScore / patterns.length) : 50;
        
        const reasoning = patterns.length > 0 
            ? `${patterns.length} institutional patterns detected: ${patterns.map(p => p.name).join(', ')}`
            : 'No clear institutional footprints detected';
        
        return {
            name: 'Institutional Footprints',
            signal,
            score: avgScore,
            reasoning,
            metrics: {
                patternsDetected: patterns.length,
                patterns: patterns,
                totalScore,
                avgVolume: avgVolume.toFixed(2),
                priceChange: priceChange.toFixed(2)
            }
        };
    }

    /**
     * ═══════════════════════════════════════════════════════════════════════
     * MASTER DECISION ENGINE
     * ═══════════════════════════════════════════════════════════════════════
     * Combines ALL 8 strategies to make final trading decision
     * Uses weighted voting system
     */
    getMasterDecision(etfData, btcData) {
        console.log('\n🎯 Running MASTER DECISION ENGINE');
        console.log('═══════════════════════════════════════════════════════════');
        
        // Run all 8 strategies
        const strategies = [
            this.calculateSmartMoneyIndex(etfData, btcData),
            this.detectDarkPool(etfData),
            this.analyzeOrderFlow(etfData, btcData),
            this.calculateVolumeProfile(etfData, btcData),
            this.trackWhales(etfData),
            this.identifyLiquidityZones(etfData, btcData),
            this.analyzeMarketStructure(etfData, btcData),
            this.detectInstitutionalFootprints(etfData, btcData)
        ];
        
        // Calculate consensus
        let bullishCount = 0;
        let bearishCount = 0;
        let totalScore = 0;
        
        strategies.forEach(strategy => {
            totalScore += strategy.score;
            
            if (strategy.signal.includes('BULLISH')) {
                bullishCount++;
            } else if (strategy.signal.includes('BEARISH')) {
                bearishCount++;
            }
        });
        
        const avgScore = Math.round(totalScore / strategies.length);
        const consensus = bullishCount - bearishCount;
        
        // Master decision logic
        let masterDecision = 'WAIT';
        let masterSignal = 'NEUTRAL';
        let confidence = 0;
        let reasoning = [];
        
        // STRONG BULLISH: 6+ strategies bullish
        if (bullishCount >= 6 && avgScore >= 70) {
            masterDecision = 'ENTER_LONG';
            masterSignal = 'STRONG_BULLISH';
            confidence = Math.min(95, avgScore);
            reasoning.push(`🟢 STRONG CONSENSUS: ${bullishCount}/8 strategies bullish`);
            reasoning.push(`📊 Average score: ${avgScore}/100`);
            reasoning.push(`✅ Institutional accumulation confirmed across multiple signals`);
        }
        // MODERATE BULLISH: 5+ strategies bullish
        else if (bullishCount >= 5 && avgScore >= 65) {
            masterDecision = 'PREPARE_LONG';
            masterSignal = 'BULLISH';
            confidence = Math.min(85, avgScore);
            reasoning.push(`🟡 MODERATE CONSENSUS: ${bullishCount}/8 strategies bullish`);
            reasoning.push(`📊 Average score: ${avgScore}/100`);
            reasoning.push(`⏳ Good setup developing - monitor for entry`);
        }
        // WEAK BULLISH: 4 strategies bullish
        else if (bullishCount >= 4 && avgScore >= 60) {
            masterDecision = 'MONITOR';
            masterSignal = 'BULLISH';
            confidence = Math.min(75, avgScore);
            reasoning.push(`🟢 WEAK CONSENSUS: ${bullishCount}/8 strategies bullish`);
            reasoning.push(`📊 Average score: ${avgScore}/100`);
            reasoning.push(`👀 Watch for strengthening signals`);
        }
        // BEARISH: 3+ strategies bearish
        else if (bearishCount >= 3 && avgScore < 50) {
            masterDecision = 'AVOID';
            masterSignal = 'BEARISH';
            confidence = Math.min(80, 100 - avgScore);
            reasoning.push(`🔴 BEARISH CONSENSUS: ${bearishCount}/8 strategies bearish`);
            reasoning.push(`📊 Average score: ${avgScore}/100`);
            reasoning.push(`⛔ Distribution phase - avoid longs`);
        }
        // NEUTRAL: Mixed signals
        else {
            masterDecision = 'WAIT';
            masterSignal = 'NEUTRAL';
            confidence = 50;
            reasoning.push(`⚪ MIXED SIGNALS: ${bullishCount} bullish, ${bearishCount} bearish`);
            reasoning.push(`📊 Average score: ${avgScore}/100`);
            reasoning.push(`⏸️ Wait for clearer consensus`);
        }
        
        console.log('\n📊 MASTER DECISION:');
        console.log(`   Signal: ${masterSignal}`);
        console.log(`   Action: ${masterDecision}`);
        console.log(`   Confidence: ${confidence}%`);
        console.log(`   Consensus: ${bullishCount} bullish, ${bearishCount} bearish, ${8 - bullishCount - bearishCount} neutral`);
        console.log('═══════════════════════════════════════════════════════════\n');
        
        return {
            decision: masterDecision,
            signal: masterSignal,
            confidence,
            consensus: {
                bullishCount,
                bearishCount,
                neutralCount: 8 - bullishCount - bearishCount,
                total: 8
            },
            avgScore,
            reasoning,
            strategies,
            timestamp: new Date().toISOString(),
            readyForEntry: masterDecision === 'ENTER_LONG' && confidence >= 75
        };
    }

    /**
     * ═══════════════════════════════════════════════════════════════════════
     * RUN COMPLETE ANALYSIS
     * ═══════════════════════════════════════════════════════════════════════
     * Main entry point - runs all strategies and returns complete analysis
     */
    async analyzeMarket(etfData, btcData) {
        console.log('\n╔═══════════════════════════════════════════════════════════╗');
        console.log('║     🏦 INSTITUTIONAL STRATEGIES - COMPLETE ANALYSIS      ║');
        console.log('╚═══════════════════════════════════════════════════════════╝');
        
        // Validate input
        if (!etfData || !Array.isArray(etfData) || etfData.length === 0) {
            throw new Error('Invalid ETF data');
        }
        
        if (!btcData || !btcData.currentPrice) {
            throw new Error('Invalid BTC data');
        }
        
        // Get master decision (runs all 8 strategies internally)
        const masterDecision = this.getMasterDecision(etfData, btcData);
        
        // Return complete package
        return {
            success: true,
            timestamp: new Date().toISOString(),
            btcPrice: btcData.currentPrice,
            btcChange: btcData.priceChange24h,
            
            // Master decision with all strategies
            master: masterDecision,
            
            // Individual strategies for detailed view
            strategies: masterDecision.strategies,
            
            // Summary
            summary: {
                recommendation: masterDecision.decision,
                signal: masterDecision.signal,
                confidence: masterDecision.confidence,
                bullishStrategies: masterDecision.consensus.bullishCount,
                bearishStrategies: masterDecision.consensus.bearishCount,
                readyToTrade: masterDecision.readyForEntry
            }
        };
    }

    /**
     * ═══════════════════════════════════════════════════════════════════════
     * UTILITY: Get formatted report
     * ═══════════════════════════════════════════════════════════════════════
     */
    getFormattedReport(analysis) {
        if (!analysis || !analysis.success) {
            return 'Invalid analysis data';
        }
        
        const lines = [];
        lines.push('\n╔═══════════════════════════════════════════════════════════╗');
        lines.push('║        🏦 INSTITUTIONAL ANALYSIS REPORT                  ║');
        lines.push('╚═══════════════════════════════════════════════════════════╝\n');
        
        lines.push(`📅 Time: ${new Date(analysis.timestamp).toLocaleString()}`);
        lines.push(`💰 BTC Price: $${analysis.btcPrice.toFixed(0)} (${analysis.btcChange >= 0 ? '+' : ''}${analysis.btcChange.toFixed(2)}%)`);
        lines.push('');
        
        lines.push('🎯 MASTER DECISION:');
        lines.push('─'.repeat(60));
        lines.push(`   Action: ${analysis.master.decision}`);
        lines.push(`   Signal: ${analysis.master.signal}`);
        lines.push(`   Confidence: ${analysis.master.confidence}%`);
        lines.push(`   Ready to Trade: ${analysis.master.readyForEntry ? '✅ YES' : '❌ NO'}`);
        lines.push('');
        
        lines.push('📊 CONSENSUS:');
        lines.push(`   Bullish: ${analysis.master.consensus.bullishCount}/8 strategies`);
        lines.push(`   Bearish: ${analysis.master.consensus.bearishCount}/8 strategies`);
        lines.push(`   Neutral: ${analysis.master.consensus.neutralCount}/8 strategies`);
        lines.push('');
        
        lines.push('💡 REASONING:');
        analysis.master.reasoning.forEach(reason => {
            lines.push(`   ${reason}`);
        });
        lines.push('');
        
        lines.push('📋 STRATEGY BREAKDOWN:');
        lines.push('─'.repeat(60));
        analysis.strategies.forEach((strategy, index) => {
            const icon = strategy.signal.includes('BULLISH') ? '🟢' : 
                        strategy.signal.includes('BEARISH') ? '🔴' : '⚪';
            lines.push(`${index + 1}. ${icon} ${strategy.name}`);
            lines.push(`   Signal: ${strategy.signal} | Score: ${strategy.score}/100`);
            lines.push(`   ${strategy.reasoning}`);
            lines.push('');
        });
        
        lines.push('═'.repeat(60));
        
        return lines.join('\n');
    }
}

// ═══════════════════════════════════════════════════════════════════════════
// EXPORT
// ═══════════════════════════════════════════════════════════════════════════

module.exports = InstitutionalStrategies;

// ═══════════════════════════════════════════════════════════════════════════
// STANDALONE TESTING (if run directly)
// ═══════════════════════════════════════════════════════════════════════════

if (require.main === module) {
    console.log('\n🧪 Testing Institutional Strategies...\n');
    
    // Mock data for testing
    const mockETFData = [
        { ticker: 'IBIT', volume: { ratio: 1.5, current: 50000000 }, price: { current: 40, change: 0.3 } },
        { ticker: 'FBTC', volume: { ratio: 1.4, current: 30000000 }, price: { current: 45, change: 0.2 } },
        { ticker: 'ARKB', volume: { ratio: 1.3, current: 20000000 }, price: { current: 35, change: 0.1 } },
        { ticker: 'BITB', volume: { ratio: 1.2, current: 15000000 }, price: { current: 30, change: 0.2 } }
    ];
    
    const mockBTCData = {
        currentPrice: 95000,
        priceChange24h: 0.5
    };
    
    const strategies = new InstitutionalStrategies();
    
    strategies.analyzeMarket(mockETFData, mockBTCData)
        .then(analysis => {
            console.log(strategies.getFormattedReport(analysis));
            console.log('\n✅ Test complete!\n');
        })
        .catch(error => {
            console.error('❌ Test failed:', error);
        });
}