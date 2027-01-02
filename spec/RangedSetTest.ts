import {IPv4, IPv4CidrRange, IPv4Prefix, IPv6, IPv6CidrRange, IPv6Prefix, RangedSet} from "../src";


describe('RangedSet: ', () => {

    it("create from single IPv4", () => {
        let singleton = RangedSet.fromSingleIP(new IPv4("0.0.0.254"));
        expect(singleton.getSize().valueOf()).toBe(1n);
        expect(singleton.getFirst().toString()).toBe("0.0.0.254");
        expect(singleton.getLast().toString()).toBe("0.0.0.254");
    });

    it("create from range string", () => {
        let rangedSet= RangedSet.fromRangeString("127.0.0.0-127.0.0.255");
        expect(rangedSet.getFirst().toString()).toEqual("127.0.0.0");
        expect(rangedSet.getLast().toString()).toEqual("127.0.0.255");
    });

    it("create from range string with spaces", () => {
        let rangedSet= RangedSet.fromRangeString("127.0.0.0 - 127.0.0.255");
        expect(rangedSet.getFirst().toString()).toEqual("127.0.0.0");
        expect(rangedSet.getLast().toString()).toEqual("127.0.0.255");
    });

    it("returns ipv4 ranged set sized 1 as cidr-able", () => {
        let rangedSet= RangedSet.fromRangeString("1.2.3.4-1.2.3.4");
        expect(rangedSet.isCidrAble()).toBeTrue();
    });

    it("returns true if ipv4 ranged is cidr-able", () => {
        let rangedSet= RangedSet.fromRangeString("31.151.0.0-31.151.255.255");
        expect(rangedSet.isCidrAble()).toBeTrue();
    });

    it("returns false if ipv4 ranged cidr size but is not cidr-able", () => {
        let rangedSet= RangedSet.fromRangeString("8.17.205.0-8.17.206.255");
        expect(rangedSet.isCidrAble()).toBeFalse();
    });

    it("returns false for ipv4 ranged set that has cidr size but is not cidr-aligned", () => {
        let rangedSet= RangedSet.fromRangeString("64.0.0.0-191.255.255.255");
        expect(rangedSet.isCidrAble()).toBeFalse();
    });

    it("returns true for byte-aligned ipv4 blocks that are cidr-able", () => {
        expect(RangedSet.fromRangeString("192.168.1.0-192.168.1.255").isCidrAble()).toBeTrue();
        expect(RangedSet.fromRangeString("192.168.1.0-192.168.1.127").isCidrAble()).toBeTrue();
        expect(RangedSet.fromRangeString("10.0.0.0-10.255.255.255").isCidrAble()).toBeTrue();
    });

    it("returns if ipv6 ranged set sized 1 is cidr-able", () => {
        let rangedSet= RangedSet.fromRangeString("2001:db8:0:0:0:0:0:0-2001:db8:0:0:0:0:0:0");
        expect(rangedSet.isCidrAble()).toBeTrue();
    });

    it("returns true if ipv6 ranged set with multiple addresses is cidr-able", () => {
        let rangedSet= RangedSet.fromRangeString("2001:db8::-2001:db8::3");
        expect(rangedSet.isCidrAble()).toBeTrue();
    });

    it("throw if create string is not well formed I", () => {
        expect(() => {
            let rangedSet= RangedSet.fromRangeString("127.0.0.0127.0.0.255");
        }).toThrowError(Error, "Argument should be in the format firstip-lastip");
    });

    it("throw if create string is not well formed II", () => {
        expect(() => {
            let rangedSet= RangedSet.fromRangeString("127.0.0.0--127.0.0.255");
        }).toThrowError(Error, "Argument should be in the format firstip-lastip");
    });

    it("throw if create string is not well formed III", () => {
        expect(() => {
            let rangedSet= RangedSet.fromRangeString("127.0.0-127.0.0");
        }).toThrowError(Error, "First IP and Last IP should be valid and same type");
    });

    it("throw if create string is not well formed IV", () => {
        expect(() => {
            let rangedSet= RangedSet.fromRangeString("127.0.0.0-2001:db8:0:ffff:ffff:ffff:ffff:ffff");
        }).toThrowError(Error, "First IP and Last IP should be valid and same type");
    });

    it("create from single IPv6", () => {
        let singleton = RangedSet.fromSingleIP(new IPv6("2001:db8:0:ffff:ffff:ffff:ffff:ffff"));
        expect(singleton.getSize().valueOf()).toBe(1n);
        expect(singleton.getFirst().toString()).toBe("2001:db8:0:ffff:ffff:ffff:ffff:ffff");
        expect(singleton.getLast().toString()).toBe("2001:db8:0:ffff:ffff:ffff:ffff:ffff");
    });

    it("test for of", () => {
        let range = new RangedSet(new IPv4("0.0.0.254"), new IPv4("0.0.1.2"));
        let index = 0;
        let expected = ["0.0.0.254","0.0.0.255", "0.0.1.0", "0.0.1.1", "0.0.1.2"];
        for (let ip of range) {
            expect(ip.toString()).toBe(expected[index]);
            index++;
        }
    });

    it('take without count', () => {
        let range = new RangedSet(new IPv4("0.0.0.254"), new IPv4("0.0.1.2"));
        let index = 0;
        let expected = ["0.0.0.254","0.0.0.255", "0.0.1.0", "0.0.1.1", "0.0.1.2"];
        for (let ip of range.take()) {
            expect(ip.toString()).toBe(expected[index]);
            index++;
        }
    });

    it('take with count', () => {
        let range = new RangedSet(new IPv4("0.0.0.0"), new IPv4("255.255.255.255"));
        let index = 0;
        let expected = ["0.0.0.0","0.0.0.1", "0.0.0.2", "0.0.0.3", "0.0.0.4"];
        for (let ip of range.take(5)) {
            expect(ip.toString()).toBe(expected[index]);
            index++;
        }
    });

    it('take up to the last IPv4 and IPv6 number', () => {
        let ipv4Range = new RangedSet(new IPv4("255.255.255.254"), new IPv4("255.255.255.255"));
        expect(Array.from(ipv4Range.take()).join()).toBe("255.255.255.254,255.255.255.255");
        expect(Array.from(ipv4Range.take(2)).join()).toBe("255.255.255.254,255.255.255.255");
        expect(Array.from(ipv4Range).join()).toBe("255.255.255.254,255.255.255.255");

        let lastIPv6 = new IPv6("ffff:ffff:ffff:ffff:ffff:ffff:ffff:ffff");
        expect(Array.from(RangedSet.fromSingleIP(lastIPv6)).join()).toBe(lastIPv6.toString());
    });

    it("fromCidr static constructor for IPv4", () => {
        let range = RangedSet
            .fromCidrRange(
                new IPv4CidrRange(IPv4.fromDecimalDottedString("127.0.0.0"), IPv4Prefix.fromNumber(24n))
            );
        expect(range.getFirst().toString()).toBe("127.0.0.0");
        expect(range.getLast().toString()).toBe("127.0.0.255");
    });

    it("fromCidr static constructor for IPv6", () => {
        let ipv6CidrRange = new IPv6CidrRange(new IPv6("2001:db8::"), new IPv6Prefix(48n));
        let range = RangedSet
            .fromCidrRange(ipv6CidrRange);

        expect(range.getFirst().toString()).toEqual("2001:db8:0:0:0:0:0:0");
        expect(range.getLast().toString()).toEqual("2001:db8:0:ffff:ffff:ffff:ffff:ffff");
    });
    it("should perform equality check, true", () => {
        let firstRange = new RangedSet(new IPv4("0.0.0.254"), new IPv4("0.0.1.2"));
        let secondRange = new RangedSet(new IPv4("0.0.0.254"), new IPv4("0.0.1.2"));
        expect(firstRange.isEquals(secondRange)).toBe(true);
    });
    it("should perform equality check, false", () => {
        let firstRange = new RangedSet(new IPv4("0.0.0.253"), new IPv4("0.0.1.2"));
        let secondRange = new RangedSet(new IPv4("0.0.0.254"), new IPv4("0.0.1.2"));
        expect(firstRange.isEquals(secondRange)).toBe(false);
    });
    it("should perform union of ranges: equal ranges", () => {
        let firstRange = new RangedSet(new IPv4("0.0.0.254"), new IPv4("0.0.1.2"));
        let secondRange = new RangedSet(new IPv4("0.0.0.254"), new IPv4("0.0.1.2"));
        let union = firstRange.union(secondRange);
        expect(union.isEquals(firstRange)).toBe(true);
    });
    it("should perform union of ranges: overlap range left", () => {
        let firstRange = new RangedSet(new IPv4("0.0.0.0"), new IPv4("0.0.0.2"));
        let secondRange = new RangedSet(new IPv4("0.0.0.1"), new IPv4("0.0.0.3"));

        let expected = new RangedSet(new IPv4("0.0.0.0"), new IPv4("0.0.0.3"));

        let union = firstRange.union(secondRange);

        expect(union.isEquals(expected)).toBe(true);
    });
    it("should perform union of ranges: overlap range right", () => {
        let firstRange = new RangedSet(new IPv4("0.0.0.1"), new IPv4("0.0.0.3"));
        let secondRange = new RangedSet(new IPv4("0.0.0.0"), new IPv4("0.0.0.2"));

        let expected = new RangedSet(new IPv4("0.0.0.0"), new IPv4("0.0.0.3"));

        let union = firstRange.union(secondRange);

        expect(union.isEquals(expected)).toBe(true);
    });

    [
        {name: "IPv4", fromValue: IPv4.fromNumber},
        {name: "IPv6", fromValue: IPv6.fromBigInt}
    ].forEach(({name, fromValue}) => {
        it(`should treat ${name} ranges that share only one IP number as overlapping`, () => {
            let range = (first: bigint, last: bigint) => new RangedSet(fromValue(first), fromValue(last));
            let firstRange = range(0n, 5n);
            let secondRange = range(5n, 9n);
            let nextRange = range(6n, 9n);
            let expected = range(0n, 9n);

            expect(firstRange.isOverlapping(secondRange)).toBeTrue();
            expect(secondRange.isOverlapping(firstRange)).toBeTrue();
            expect(firstRange.union(secondRange).isEquals(expected)).toBeTrue();
            expect(secondRange.union(firstRange).isEquals(expected)).toBeTrue();

            expect(firstRange.isOverlapping(nextRange)).toBeFalse();
            expect(nextRange.isOverlapping(firstRange)).toBeFalse();
        });
    });

    it("should perform union of ranges: contains the other", () => {
        let firstRange = new RangedSet(new IPv4("0.0.0.1"), new IPv4("0.0.0.5"));
        let secondRange = new RangedSet(new IPv4("0.0.0.2"), new IPv4("0.0.0.4"));
        let expected = new RangedSet(new IPv4("0.0.0.1"), new IPv4("0.0.0.5"));
        let union = firstRange.union(secondRange);
        expect(union.isEquals(expected)).toBe(true);
    });

    it("should perform union of ranges: contains by the other", () => {
        let firstRange = new RangedSet(new IPv4("0.0.0.2"), new IPv4("0.0.0.4"));
        let secondRange = new RangedSet(new IPv4("0.0.0.1"), new IPv4("0.0.0.5"));
        let expected = new RangedSet(new IPv4("0.0.0.1"), new IPv4("0.0.0.5"));
        let union = firstRange.union(secondRange);
        expect(union.isEquals(expected)).toBe(true);
    });

   it("should realise intersecting range does not contains each other", () => {
        let oneToTen     = new RangedSet(new IPv4("0.0.0.1"), new IPv4("0.0.0.10"));
        let fiveToFifteen = new RangedSet(new IPv4("0.0.0.5"), new IPv4("0.0.0.15"));
        expect(oneToTen.contains(fiveToFifteen)).toBe(false);
    });

   it("should realise intersecting range are not inside each other", () => {
        let oneToTen     = new RangedSet(new IPv4("0.0.0.1"), new IPv4("0.0.0.10"));
        let fiveToFifteen = new RangedSet(new IPv4("0.0.0.5"), new IPv4("0.0.0.15"));
        expect(oneToTen.inside(fiveToFifteen)).toBe(false);
    });

   it("should realise smaller range are inside larger containing  range", () => {
        let oneToTen     = new RangedSet(new IPv4("0.0.0.1"), new IPv4("0.0.0.10"));
        let zeroToTwenty  = new RangedSet(new IPv4("0.0.0.0"), new IPv4("0.0.0.20"));
        expect(oneToTen.inside(zeroToTwenty)).toBe(true);
    });

   it("should realise larger range contains smaller range", () => {
        let oneToTen     = new RangedSet(new IPv4("0.0.0.1"), new IPv4("0.0.0.10"));
        let zeroToTwenty  = new RangedSet(new IPv4("0.0.0.0"), new IPv4("0.0.0.20"));
        expect(zeroToTwenty.contains(oneToTen)).toBe(true);
    });

    it("should preprend", () => {
        let firstRange = new RangedSet(new IPv4("0.0.0.5"), new IPv4("0.0.0.10"));
        let secondRange = new RangedSet(new IPv4("0.0.0.1"), new IPv4("0.0.0.4"));
        let extendedRange = firstRange.prepend(secondRange);

        expect(extendedRange.toRangeString()).toEqual("0.0.0.1-0.0.0.10")
    });

    it("should throw if ranges not adjacent when preprending", () => {
        var firstRange = new RangedSet(new IPv4("0.0.0.5"), new IPv4("0.0.0.10"));
        var secondRange = new RangedSet(new IPv4("0.0.0.1"), new IPv4("0.0.0.5"));

        expect(() => {
            let extendedRange = firstRange.prepend(secondRange);
        }).toThrowError(Error);

        var firstRange = new RangedSet(new IPv4("0.0.0.7"), new IPv4("0.0.0.10"));
        var secondRange = new RangedSet(new IPv4("0.0.0.1"), new IPv4("0.0.0.5"));

        expect(() => {
            let extendedRange = firstRange.prepend(secondRange);
        }).toThrowError(Error);
    });


    it("should append", () => {
        let firstRange = new RangedSet(new IPv4("0.0.0.1"), new IPv4("0.0.0.4"));
        let secondRange = new RangedSet(new IPv4("0.0.0.5"), new IPv4("0.0.0.10"));
        let extendedRange = firstRange.append(secondRange);

        expect(extendedRange.toRangeString()).toEqual("0.0.0.1-0.0.0.10")
    });

    it("should throw if ranges not adjacent when appending", () => {
        var firstRange = new RangedSet(new IPv4("0.0.0.1"), new IPv4("0.0.0.5"));
        var secondRange = new RangedSet(new IPv4("0.0.0.5"), new IPv4("0.0.0.10"));

        expect(() => {
            let extendedRange = firstRange.append(secondRange);
        }).toThrowError(Error);

        var firstRange = new RangedSet(new IPv4("0.0.0.1"), new IPv4("0.0.0.3"));
        var secondRange = new RangedSet(new IPv4("0.0.0.9"), new IPv4("0.0.0.10"));

        expect(() => {
            let extendedRange = firstRange.append(secondRange);
        }).toThrowError(Error);

    });

    it('should convert range to Cidr range IPv4', () => {
        let convertedRange = new RangedSet(
            IPv4.fromDecimalDottedString("127.0.0.0"),
            IPv4.fromDecimalDottedString("127.0.0.255")
            ).toCidrRange();

        expect(convertedRange.toCidrString()).toEqual("127.0.0.0/24")
    });

    it('should convert range to Cidr range IPv6', () => {
        let convertedRange = new RangedSet(
            IPv6.fromHexadecatet("2620:0:0:0:0:0:0:0"),
            IPv6.fromHexadecatet("2620:0:ffff:ffff:ffff:ffff:ffff:ffff")
        ).toCidrRange();

        expect(convertedRange.toCidrString()).toEqual("2620:0:0:0:0:0:0:0/32")
    });

    it('should not convert range to IPv4 Cidr range', () => {
        expect(() => {
            new RangedSet(
                IPv4.fromDecimalDottedString("127.0.0.1"),
                IPv4.fromDecimalDottedString("127.0.1.0")
            ).toCidrRange();
        }).toThrowError(Error, "Range cannot be converted to CIDR");
    });

    it('should not convert range to IPv6 Cidr range', () => {
        expect(() => {
            new RangedSet(
                IPv6.fromHexadecatet("2620:0:0:0:0:0:0:1"),
                IPv6.fromHexadecatet("2620:0:0:0:0:0:1:0"),
            ).toCidrRange();
        }).toThrowError(Error, "Range cannot be converted to CIDR");
    });

    it('should not convert range to IPv4 Cidr range', () => {
        expect(() => {
            new RangedSet(
                IPv4.fromDecimalDottedString("127.0.0.1"),
                IPv4.fromDecimalDottedString("127.0.0.255")
            ).toCidrRange();
        }).toThrowError(Error, "Given size can't be created via cidr prefix");
    });

    it('should not convert range to IPv6 Cidr range', () => {
        expect(() => {
            new RangedSet(
                IPv6.fromHexadecatet("2620:0:0:0:0:0:0:1"),
                IPv6.fromHexadecatet("2620:0:ffff:ffff:ffff:ffff:ffff:eeee")
            ).toCidrRange();
        }).toThrowError(Error, "Given size can't be created via cidr prefix");
    });

    it("should throw error when constructing with first grater than last", () => {
        expect(() => {
            new RangedSet(
                IPv6.fromHexadecatet("2620:0:ffff:ffff:ffff:ffff:ffff:eeee"),
                IPv6.fromHexadecatet("2620:0:0:0:0:0:0:1")
            )
        }).toThrowError(Error);
    });

    describe("Make Range", () => {
        describe("IPv4", () => {

            it("should pick whole range as sub range", () => {
                let originalRange = new RangedSet(
                    IPv4.fromDecimalDottedString("127.0.0.0"),
                    IPv4.fromDecimalDottedString("127.0.0.255")
                );

                expect(()=>{
                    let subRange = originalRange.takeSubRange(0n, BigInt(0));
                }).toThrowError(Error, "Sub range cannot be zero");
            });

            it("should pick whole range as sub range", () => {
                let originalRange = new RangedSet(
                    IPv4.fromDecimalDottedString("127.0.0.0"),
                    IPv4.fromDecimalDottedString("127.0.0.255")
                );

                let subRange = originalRange.takeSubRange(0n, BigInt(256));
                expect(subRange.toRangeString()).toEqual("127.0.0.0-127.0.0.255");
            });
            it("should pick whole range with offset 1", () => {
                let originalRange = new RangedSet(
                    IPv4.fromDecimalDottedString("127.0.0.0"),
                    IPv4.fromDecimalDottedString("127.0.0.255")
                );

                let subRange = originalRange.takeSubRange(1n, BigInt(255));
                expect(subRange.toRangeString()).toEqual("127.0.0.1-127.0.0.255");
            });
            it("should throw an exception if size is larger than range", () => {
                let originalRange = new RangedSet(
                    IPv4.fromDecimalDottedString("127.0.0.0"),
                    IPv4.fromDecimalDottedString("127.0.0.255")
                );

                expect(()=>{
                    let subRange = originalRange.takeSubRange(0n, BigInt(257));
                }).toThrowError(Error, "Requested range is greater than what can be taken");
            });

            it("should throw an exception if size is larger than range due to offset", () => {
                let originalRange = new RangedSet(
                    IPv4.fromDecimalDottedString("127.0.0.0"),
                    IPv4.fromDecimalDottedString("127.0.0.255")
                );

                expect(()=>{
                    let subRange = originalRange.takeSubRange(BigInt(4), BigInt(256));
                }).toThrowError(Error, "Requested range is greater than what can be taken");
            });

        });

        describe("IPv6", () => {

            it("should pick whole range as sub range", () => {
                let originalRange = new RangedSet(
                    IPv6.fromHexadecatet("2001:d00:0:0:0:0:0:0"),
                    IPv6.fromHexadecatet("2001:dff:ffff:ffff:ffff:ffff:ffff:ffff")
                );

                expect(()=>{
                    let subRange = originalRange.takeSubRange(0n, BigInt(0));
                }).toThrowError(Error, "Sub range cannot be zero");
            });

            it("should pick whole range as sub range", () => {
                let originalRange = new RangedSet(
                    IPv6.fromHexadecatet("2001:d00:0:0:0:0:0:0"),
                    IPv6.fromHexadecatet("2001:dff:ffff:ffff:ffff:ffff:ffff:ffff")
                );

                let subRange = originalRange.takeSubRange(0n, BigInt("20282409603651670423947251286016"));
                expect(subRange.toRangeString()).toEqual("2001:d00:0:0:0:0:0:0-2001:dff:ffff:ffff:ffff:ffff:ffff:ffff");
            });
            it("should pick whole range with offset 1", () => {
                let originalRange = new RangedSet(
                    IPv6.fromHexadecatet("2001:d00:0:0:0:0:0:0"),
                    IPv6.fromHexadecatet("2001:dff:ffff:ffff:ffff:ffff:ffff:ffff")
                );

                let subRange = originalRange.takeSubRange(1n, BigInt("20282409603651670423947251286015"));
                expect(subRange.toRangeString()).toEqual("2001:d00:0:0:0:0:0:1-2001:dff:ffff:ffff:ffff:ffff:ffff:ffff");
            });
            it("should throw an exception if size is larger than range", () => {
                let originalRange = new RangedSet(
                    IPv6.fromHexadecatet("2001:d00:0:0:0:0:0:0"),
                    IPv6.fromHexadecatet("2001:dff:ffff:ffff:ffff:ffff:ffff:ffff")
                );

                expect(()=>{
                    let subRange = originalRange.takeSubRange(0n, BigInt("20282409603651670423947251286018"));
                }).toThrowError(Error, "Requested range is greater than what can be taken");
            });

            it("should throw an exception if size is larger than range due to offset", () => {
                let originalRange = new RangedSet(
                    IPv6.fromHexadecatet("2001:d00:0:0:0:0:0:0"),
                    IPv6.fromHexadecatet("2001:dff:ffff:ffff:ffff:ffff:ffff:ffff")
                );

                expect(()=>{
                    let subRange = originalRange.takeSubRange(BigInt("20282409603651670423947251286018"), BigInt("20282409603651670423947251286018"));
                }).toThrowError(Error, "Requested range is greater than what can be taken");
            });
        });
    });

    describe("subtract", () => {
        it("removes an ordinary IPv4 overlap without expanding the range", () => {
            let original = new RangedSet(new IPv4("192.168.0.0"), new IPv4("192.168.0.5"));
            let toSubtract = new RangedSet(new IPv4("192.168.0.4"), new IPv4("192.168.0.9"));

            let result: RangedSet<IPv4> = original.subtract(toSubtract);

            expect(result.toRangeString()).toEqual("192.168.0.0-192.168.0.3");
            expect(result.getSize()).toEqual(4n);
            expect(original.contains(result)).toBeTrue();
            expect(result.getLast().isLessThan(toSubtract.getFirst())).toBeTrue();
        });

        it("removes an ordinary IPv6 overlap without expanding the range", () => {
            let original = new RangedSet(new IPv6("2001:db8::"), new IPv6("2001:db8::5"));
            let toSubtract = new RangedSet(new IPv6("2001:db8::4"), new IPv6("2001:db8::9"));

            let result: RangedSet<IPv6> = original.subtract(toSubtract);

            expect(result.toRangeString()).toEqual("2001:db8:0:0:0:0:0:0-2001:db8:0:0:0:0:0:3");
            expect(result.getSize()).toEqual(4n);
            expect(original.contains(result)).toBeTrue();
            expect(result.getLast().isLessThan(toSubtract.getFirst())).toBeTrue();
        });

        [
            {name: "IPv4", fromValue: IPv4.fromNumber, bits: 32n, segmentBoundary: 256n},
            {name: "IPv6", fromValue: IPv6.fromBigInt, bits: 128n, segmentBoundary: 65536n}
        ].forEach(({name, fromValue, bits, segmentBoundary}) => {
            describe(name, () => {
                let range = (first: bigint, last: bigint) => new RangedSet(fromValue(first), fromValue(last));
                let maximum = (1n << bits) - 1n;

                [
                    {name: "removes a shared endpoint", first: 0n, last: 5n, removeFirst: 5n, removeLast: 9n, expectedLast: 4n},
                    {name: "leaves the zero address as a singleton", first: 0n, last: 5n, removeFirst: 1n, removeLast: 9n, expectedLast: 0n},
                    {name: "handles an overlap extending to the maximum address", first: maximum - 5n, last: maximum - 1n, removeFirst: maximum - 3n, removeLast: maximum, expectedLast: maximum - 4n},
                    {name: "removes a suffix ending at the maximum address", first: maximum - 5n, last: maximum, removeFirst: maximum - 3n, removeLast: maximum, expectedLast: maximum - 4n},
                    {name: "removes a singleton at the maximum address", first: maximum - 5n, last: maximum, removeFirst: maximum, removeLast: maximum, expectedLast: maximum - 1n},
                    {name: "borrows across an address segment", first: segmentBoundary - 2n, last: segmentBoundary + 1n, removeFirst: segmentBoundary, removeLast: segmentBoundary + 3n, expectedLast: segmentBoundary - 1n}
                ].forEach(({name, first, last, removeFirst, removeLast, expectedLast}) => {
                    it(name, () => {
                        let original = range(first, last);
                        let toSubtract = range(removeFirst, removeLast);

                        let result = original.subtract(toSubtract);

                        expect(result.getFirst().getValue()).toEqual(first);
                        expect(result.getLast().getValue()).toEqual(expectedLast);
                        expect(result.getSize()).toEqual(expectedLast - first + 1n);
                        expect(original.contains(result)).toBeTrue();
                        expect(result.getLast().isLessThan(toSubtract.getFirst())).toBeTrue();
                    });
                });

                [
                    {name: "consecutive ranges", first: 0n, last: 5n, removeFirst: 6n, removeLast: 9n},
                    {name: "separated ranges", first: 0n, last: 5n, removeFirst: 7n, removeLast: 9n}
                ].forEach(({name, first, last, removeFirst, removeLast}) => {
                    it(`continues to reject ${name}`, () => {
                        let original = range(first, last);
                        let toSubtract = range(removeFirst, removeLast);

                        expect(original.isOverlapping(toSubtract)).toBeFalse();
                        expect(toSubtract.isOverlapping(original)).toBeFalse();
                        expect(() => original.subtract(toSubtract)).toThrowError("Cannot subtract ranges that are not overlapping");
                        expect(() => toSubtract.subtract(original)).toThrowError("Cannot subtract ranges that are not overlapping");
                    });
                });

                [
                    {name: "reverse-direction overlaps", first: 4n, last: 9n, removeFirst: 0n, removeLast: 5n},
                    {name: "reverse-direction overlaps sharing an endpoint", first: 5n, last: 9n, removeFirst: 0n, removeLast: 5n},
                    {name: "equal ranges", first: 0n, last: 5n, removeFirst: 0n, removeLast: 5n},
                    {name: "a contained prefix", first: 0n, last: 9n, removeFirst: 0n, removeLast: 5n},
                    {name: "a covering range starting earlier", first: 1n, last: 5n, removeFirst: 0n, removeLast: 9n}
                ].forEach(({name, first, last, removeFirst, removeLast}) => {
                    it(`continues to reject ${name}`, () => {
                        expect(() => range(first, last).subtract(range(removeFirst, removeLast)))
                            .toThrowError("Cannot subtract a larger range from this range");
                    });
                });

                it("rejects complete removal by a longer range with the same start", () => {
                    [0n, 1n].forEach(first => {
                        expect(() => range(first, 5n).subtract(range(first, 9n)))
                            .toThrowError("Subtraction must leave a single range at the beginning");
                    });
                });

                it("rejects removal requiring two remainders, which difference supports", () => {
                    let original = range(0n, 9n);
                    let toSubtract = range(4n, 5n);

                    expect(() => original.subtract(toSubtract))
                        .toThrowError("Subtraction must leave a single range at the beginning");
                    expect(original.difference(toSubtract).map(remainder => [
                        remainder.getFirst().getValue(), remainder.getLast().getValue()
                    ])).toEqual([[0n, 3n], [6n, 9n]]);
                });
            });
        });
    });

    describe("Subtract Range", () => {
        describe("IPv4", () => {
            it("it should subtract all", () => {
                let original = new RangedSet(
                    IPv4.fromDecimalDottedString("127.0.0.0"),
                    IPv4.fromDecimalDottedString("127.0.0.255")
                );

                let toSubtract = new RangedSet(
                    IPv4.fromDecimalDottedString("127.0.0.0"),
                    IPv4.fromDecimalDottedString("127.0.0.255")
                );

                let result = original.difference(toSubtract);
                expect(result.length).toEqual(0);
            });

            it("it should subtract from beginning", () => {
                let original = new RangedSet(
                    IPv4.fromDecimalDottedString("127.0.0.0"),
                    IPv4.fromDecimalDottedString("127.0.0.255")
                );

                let toSubtract = new RangedSet(
                    IPv4.fromDecimalDottedString("127.0.0.0"),
                    IPv4.fromDecimalDottedString("127.0.0.3")
                );

                let result = original.difference(toSubtract);
                expect(result.length).toEqual(1);
                expect(result[0].toRangeString()).toEqual("127.0.0.4-127.0.0.255");
            });

            it("it should subtract up to end", () => {
                let original = new RangedSet(
                    IPv4.fromDecimalDottedString("127.0.0.0"),
                    IPv4.fromDecimalDottedString("127.0.0.255")
                );

                let toSubtract = new RangedSet(
                    IPv4.fromDecimalDottedString("127.0.0.253"),
                    IPv4.fromDecimalDottedString("127.0.0.255")
                );

                let result = original.difference(toSubtract);
                expect(result.length).toEqual(1);
                expect(result[0].toRangeString()).toEqual("127.0.0.0-127.0.0.252");
            });

            it("it should subtract from middle", () => {
                let original = new RangedSet(
                    IPv4.fromDecimalDottedString("127.0.0.0"),
                    IPv4.fromDecimalDottedString("127.0.0.255")
                );

                let toSubtract = new RangedSet(
                    IPv4.fromDecimalDottedString("127.0.0.240"),
                    IPv4.fromDecimalDottedString("127.0.0.250")
                );

                let result = original.difference(toSubtract);
                expect(result.length).toEqual(2);
                expect(result[0].toRangeString()).toEqual("127.0.0.0-127.0.0.239");
                expect(result[1].toRangeString()).toEqual("127.0.0.251-127.0.0.255");
            });

            describe("Less than test", () => {
                it('should tell if less than if first ip is less', () => {
                    let first = new RangedSet(
                        IPv4.fromDecimalDottedString("192.168.0.128"),
                        IPv4.fromDecimalDottedString("192.168.0.159")
                    );

                    let second = new RangedSet(
                        IPv4.fromDecimalDottedString("192.168.0.16"),
                        IPv4.fromDecimalDottedString("192.168.0.63")
                    );

                    expect(first.isLessThan(second)).toBe(false);
                    expect(second.isLessThan(first)).toBe(true);
                });
                it('should tell if less than based on size if first ip is same', () => {
                    let first = new RangedSet(
                        IPv4.fromDecimalDottedString("192.168.0.128"),
                        IPv4.fromDecimalDottedString("192.168.0.159")
                    );

                    let second = new RangedSet(
                        IPv4.fromDecimalDottedString("192.168.0.128"),
                        IPv4.fromDecimalDottedString("192.168.0.255")
                    );

                    expect(first.isLessThan(second)).toBe(true);
                    expect(second.isLessThan(first)).toBe(false);
                });
                it('should tell if less than when equals', () => {
                    let first = new RangedSet(
                        IPv4.fromDecimalDottedString("192.168.0.128"),
                        IPv4.fromDecimalDottedString("192.168.0.159")
                    );

                    let second = new RangedSet(
                        IPv4.fromDecimalDottedString("192.168.0.128"),
                        IPv4.fromDecimalDottedString("192.168.0.159")
                    );

                    expect(first.isLessThan(second)).toBe(false);
                    expect(second.isLessThan(first)).toBe(false);
                });
            });
            describe("Greater than test", () => {
                it('should tell if less than if first ip is less', () => {
                    let first = new RangedSet(
                        IPv4.fromDecimalDottedString("192.168.0.128"),
                        IPv4.fromDecimalDottedString("192.168.0.159")
                    );

                    let second = new RangedSet(
                        IPv4.fromDecimalDottedString("192.168.0.16"),
                        IPv4.fromDecimalDottedString("192.168.0.63")
                    );

                    expect(first.isGreaterThan(second)).toBe(true);
                    expect(second.isGreaterThan(first)).toBe(false);
                });
                it('should tell if less than based on size if first ip is same', () => {
                    let first = new RangedSet(
                        IPv4.fromDecimalDottedString("192.168.0.128"),
                        IPv4.fromDecimalDottedString("192.168.0.159")
                    );

                    let second = new RangedSet(
                        IPv4.fromDecimalDottedString("192.168.0.128"),
                        IPv4.fromDecimalDottedString("192.168.0.255")
                    );

                    expect(first.isGreaterThan(second)).toBe(false);
                    expect(second.isGreaterThan(first)).toBe(true);
                });
                it('should tell if less than when equals', () => {
                    let first = new RangedSet(
                        IPv4.fromDecimalDottedString("192.168.0.128"),
                        IPv4.fromDecimalDottedString("192.168.0.159")
                    );

                    let second = new RangedSet(
                        IPv4.fromDecimalDottedString("192.168.0.128"),
                        IPv4.fromDecimalDottedString("192.168.0.159")
                    );

                    expect(first.isGreaterThan(second)).toBe(false);
                    expect(second.isGreaterThan(first)).toBe(false);
                });
            });

        });

        describe("IPv6", () => {

            it("create from range string", () => {
                let rangedSet= RangedSet.fromRangeString("2620:0:0:0:0:0:0:0-2620:0:ffff:ffff:ffff:ffff:ffff:ffff");
                expect(rangedSet.getFirst().toString()).toEqual("2620:0:0:0:0:0:0:0");
                expect(rangedSet.getLast().toString()).toEqual("2620:0:ffff:ffff:ffff:ffff:ffff:ffff");
            });

            it("create from range string with spaces", () => {
                let rangedSet= RangedSet.fromRangeString("2620:0:0:0:0:0:0:0 - 2620:0:ffff:ffff:ffff:ffff:ffff:ffff");
                expect(rangedSet.getFirst().toString()).toEqual("2620:0:0:0:0:0:0:0");
                expect(rangedSet.getLast().toString()).toEqual("2620:0:ffff:ffff:ffff:ffff:ffff:ffff");
            });

            it("throw if create string is not well formed I", () => {
                expect(() => {
                    let rangedSet= RangedSet.fromRangeString("2620:0:0:0:0:0:0:02620:0:ffff:ffff:ffff:ffff:ffff:ffff");
                }).toThrowError(Error, "Argument should be in the format firstip-lastip");
            });

            it("throw if create string is not well formed II", () => {
                expect(() => {
                    let rangedSet= RangedSet.fromRangeString("2620:0:0:0:0:0:0:0 -- 2620:0:ffff:ffff:ffff:ffff:ffff:ffff");
                }).toThrowError(Error, "Argument should be in the format firstip-lastip");
            });

            it("throw if create string is not well formed II", () => {
                expect(() => {
                    let rangedSet= RangedSet.fromRangeString("2620::::0:0 - 2620:0:ffff:ffff:ffff:ffff:ffff:ffff");
                }).toThrowError(Error, "First IP and Last IP should be valid and same type");
            });

            it("it should subtract all", () => {
                let original = new RangedSet(
                    IPv6.fromHexadecatet("2620:0:0:0:0:0:0:0"),
                    IPv6.fromHexadecatet("2620:0:ffff:ffff:ffff:ffff:ffff:ffff")
                );

                let toSubtract = new RangedSet(
                    IPv6.fromHexadecatet("2620:0:0:0:0:0:0:0"),
                    IPv6.fromHexadecatet("2620:0:ffff:ffff:ffff:ffff:ffff:ffff")
                );

                let result = original.difference(toSubtract);
                expect(result.length).toEqual(0);
            });

            it("it should subtract from beginning", () => {
                let original = new RangedSet(
                    IPv6.fromHexadecatet("2620:0:0:0:0:0:0:0"),
                    IPv6.fromHexadecatet("2620:0:ffff:ffff:ffff:ffff:ffff:ffff")
                );

                let toSubtract = new RangedSet(
                    IPv6.fromHexadecatet("2620:0:0:0:0:0:0:3"),
                    IPv6.fromHexadecatet("2620:0:ffff:ffff:ffff:ffff:ffff:ffff")
                );

                let result = original.difference(toSubtract);
                expect(result.length).toEqual(1);
                expect(result[0].toRangeString()).toEqual("2620:0:0:0:0:0:0:0-2620:0:0:0:0:0:0:2");
            });

            it("it should subtract up to end", () => {
                let original = new RangedSet(
                    IPv6.fromHexadecatet("2620:0:0:0:0:0:0:0"),
                    IPv6.fromHexadecatet("2620:0:ffff:ffff:ffff:ffff:ffff:ffff")
                );

                let toSubtract = new RangedSet(
                    IPv6.fromHexadecatet("2620:0:0:0:0:0:0:bbbb"),
                    IPv6.fromHexadecatet("2620:0:ffff:ffff:ffff:ffff:ffff:ffff")
                );

                let result = original.difference(toSubtract);
                expect(result.length).toEqual(1);
                expect(result[0].toRangeString()).toEqual("2620:0:0:0:0:0:0:0-2620:0:0:0:0:0:0:bbba");
            });

            it("it should subtract from middle", () => {
                let original = new RangedSet(
                    IPv6.fromHexadecatet("2620:0:0:0:0:0:0:0"),
                    IPv6.fromHexadecatet("2620:0:ffff:ffff:ffff:ffff:ffff:ffff")
                );

                let toSubtract = new RangedSet(
                    IPv6.fromHexadecatet("2620:0:0:0:0:0:0:200"),
                    IPv6.fromHexadecatet("2620:0:0:0:0:0:0:400")
                );

                let result = original.difference(toSubtract);
                expect(result.length).toEqual(2);
                expect(result[0].toRangeString()).toEqual("2620:0:0:0:0:0:0:0-2620:0:0:0:0:0:0:1ff");
                expect(result[1].toRangeString()).toEqual("2620:0:0:0:0:0:0:401-2620:0:ffff:ffff:ffff:ffff:ffff:ffff");
            });

            describe("Less than test", () => {
                it('should tell if less than if first ip is less', () => {
                    let first = new RangedSet(
                        IPv6.fromHexadecatet("3620:0:0:0:0:0:0:0"),
                        IPv6.fromHexadecatet("3620:0:ffff:ffff:ffff:ffff:ffff:ffff")
                    );

                    let second = new RangedSet(
                        IPv6.fromHexadecatet("2620:0:0:0:0:0:0:0"),
                        IPv6.fromHexadecatet("2620:0:ffff:ffff:ffff:ffff:ffff:ffff")
                    );

                    expect(first.isLessThan(second)).toBe(false);
                    expect(second.isLessThan(first)).toBe(true);
                });
                it('should tell if less than based on size if first ip is same', () => {
                    let first = new RangedSet(
                        IPv6.fromHexadecatet("3620:0:0:0:0:0:0:0"),
                        IPv6.fromHexadecatet("3620:0:0:0:0:0:0:ffff")
                    );

                    let second = new RangedSet(
                        IPv6.fromHexadecatet("3620:0:0:0:0:0:0:0"),
                        IPv6.fromHexadecatet("3620:0:ffff:ffff:ffff:ffff:ffff:ffff")
                    );

                    expect(first.isLessThan(second)).toBe(true);
                    expect(second.isLessThan(first)).toBe(false);
                });
                it('should tell if less than when equals', () => {
                    let first = new RangedSet(
                        IPv6.fromHexadecatet("3620:0:0:0:0:0:0:0"),
                        IPv6.fromHexadecatet("3620:0:ffff:ffff:ffff:ffff:ffff:ffff")
                    );

                    let second = new RangedSet(
                        IPv6.fromHexadecatet("3620:0:0:0:0:0:0:0"),
                        IPv6.fromHexadecatet("3620:0:ffff:ffff:ffff:ffff:ffff:ffff")
                    );

                    expect(first.isLessThan(second)).toBe(false);
                    expect(second.isLessThan(first)).toBe(false);
                });
            });
            describe("Greater than test", () => {
                it('should tell if less than if first ip is less', () => {
                    let first = new RangedSet(
                        IPv6.fromHexadecatet("3620:0:0:0:0:0:0:0"),
                        IPv6.fromHexadecatet("3620:0:ffff:ffff:ffff:ffff:ffff:ffff")
                    );

                    let second = new RangedSet(
                        IPv6.fromHexadecatet("2620:0:0:0:0:0:0:0"),
                        IPv6.fromHexadecatet("2620:0:ffff:ffff:ffff:ffff:ffff:ffff")
                    );

                    expect(first.isGreaterThan(second)).toBe(true);
                    expect(second.isGreaterThan(first)).toBe(false);
                });
                it('should tell if less than based on size if first ip is same', () => {
                    let first = new RangedSet(
                        IPv6.fromHexadecatet("3620:0:0:0:0:0:0:0"),
                        IPv6.fromHexadecatet("3620:0:0:0:0:0:0:ffff")
                    );

                    let second = new RangedSet(
                        IPv6.fromHexadecatet("3620:0:0:0:0:0:0:0"),
                        IPv6.fromHexadecatet("3620:0:ffff:ffff:ffff:ffff:ffff:ffff")
                    );

                    expect(first.isGreaterThan(second)).toBe(false);
                    expect(second.isGreaterThan(first)).toBe(true);
                });
                it('should tell if less than when equals', () => {
                    let first = new RangedSet(
                        IPv6.fromHexadecatet("3620:0:0:0:0:0:0:0"),
                        IPv6.fromHexadecatet("3620:0:ffff:ffff:ffff:ffff:ffff:ffff")
                    );

                    let second = new RangedSet(
                        IPv6.fromHexadecatet("3620:0:0:0:0:0:0:0"),
                        IPv6.fromHexadecatet("3620:0:ffff:ffff:ffff:ffff:ffff:ffff")
                    );

                    expect(first.isGreaterThan(second)).toBe(false);
                    expect(second.isGreaterThan(first)).toBe(false);
                });
            });
        });
    });
});
