import { HhdSample, parseForcePacket } from "@/lib/hhd/protocol";

describe("device measurement packet", () => {
	it("should parse single packet correctly", () => {
		const sample: HhdSample = {
			seq: 65535,
			timestampMs: 4294967295,
			forceKg: Math.fround(3.2),
			status: 0,
		};

		const result = parseForcePacket(createHHDPacket(sample));

		expect(result).not.toBeNull();
		expect(result?.length).toBe(1);
		expect(result?.[0]).toEqual(sample);
	});

	it("should parse multiple packet correctly", () => {
		const samples: HhdSample[] = [
			{
				seq: 0,
				timestampMs: 100,
				forceKg: Math.fround(0.1),
				status: 0,
			},
			{
				seq: 1,
				timestampMs: 1000,
				forceKg: Math.fround(0.5),
				status: 0,
			},
			{
				seq: 2,
				timestampMs: 2000,
				forceKg: Math.fround(1.2),
				status: 0,
			},
			{
				seq: 3,
				timestampMs: 3000,
				forceKg: Math.fround(2.1),
				status: 0,
			},
		];

		const result = parseForcePacket(createHHDPacket(samples));

		expect(result).not.toBeNull();
		expect(result?.length).toBe(samples.length);
		for (const sample of samples) {
			expect(result).toContainEqual(sample);
		}
	});
});

// TODO:
describe("device command packet", () => {
	it.todo("should create packet correctly");
});

function createHHDPacket(data: HhdSample | HhdSample[]): DataView {
	if (data instanceof Array) {
		const packet = new DataView(new ArrayBuffer(11 * data.length));
		data.forEach((data, idx) => {
			const offset = idx * 11;
			packet.setUint16(offset + 0, data.seq, true);
			packet.setUint32(offset + 2, data.timestampMs, true);
			packet.setFloat32(offset + 6, data.forceKg, true);
			packet.setUint8(offset + 10, data.status);
		});

		return packet;
	}

	const packet = new DataView(new ArrayBuffer(11));
	packet.setUint16(0, data.seq, true);
	packet.setUint32(2, data.timestampMs, true);
	packet.setFloat32(6, data.forceKg, true);
	packet.setUint8(10, data.status);

	return packet;
}
