import { endpoint } from "@server/endpoint";
import { Flat } from "@server/modules/households/model";

export const GET = endpoint(async ({ user }) => {
  const flats = await Flat.aggregate([
    {
      $match: {
        "members.uid": user.id,
        payments: { $elemMatch: { receiver: user.id, hasProof: true } },
      },
    },
    { $sort: { _id: -1 } },
    { $limit: 100 },
    {
      $project: {
        name: 1,
        "members.uid": 1,
        "members.name": 1,
        payments: {
          $filter: {
            input: "$payments",
            as: "payment",
            cond: {
              $and: [
                { $eq: ["$$payment.receiver", user.id] },
                { $eq: ["$$payment.hasProof", true] },
              ],
            },
          },
        },
      },
    },
  ]);

  const items = [];
  for (const flat of flats) {
    const names = new Map(flat.members.map((m) => [m.uid, m.name]));
    const householdId = flat._id.toString();
    for (const p of flat.payments || []) {
      if (p.receiver !== user.id || !p.hasProof) continue;
      items.push({
        paymentId: p._id.toString(),
        householdId,
        householdName: flat.name,
        payerName: names.get(p.payer) || "Former member",
        total: p.total,
        status: p.status,
        at: p.at,
        utr: p.utr || "",
      });
    }
  }
  items.sort(
    (a, b) =>
      new Date(b.at || 0).getTime() - new Date(a.at || 0).getTime() ||
      b.paymentId.localeCompare(a.paymentId),
  );
  return { items: items.slice(0, 100) };
});
