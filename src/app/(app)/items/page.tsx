export const dynamic = "force-dynamic";

import { auth } from "@/auth";
import { getAllItems } from "@/lib/db/items";
import ItemCard from "@/components/dashboard/ItemCard";
import Pagination from "@/components/dashboard/Pagination";
import { ITEMS_PER_PAGE } from "@/lib/constants/pagination";
import { parsePage } from "@/lib/utils";

interface Props {
  searchParams: Promise<{ page?: string }>;
}

export default async function AllItemsPage({ searchParams }: Props) {
  const page = parsePage((await searchParams).page);

  // auth() is request-cached — the (app) layout already verified the session
  const session = await auth();

  const { data: items, totalCount } = await getAllItems(session!.user!.id, page);
  const totalPages = Math.ceil(totalCount / ITEMS_PER_PAGE);

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      <div>
        <h1 className="text-2xl font-semibold mb-1">All Items</h1>
        <p className="text-muted-foreground text-sm">
          {totalCount} {totalCount === 1 ? "item" : "items"}, most recently used first
        </p>
      </div>

      {items.length === 0 ? (
        <p className="text-muted-foreground text-sm">No items yet.</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {items.map((item) => (
            <ItemCard key={item.id} item={item} />
          ))}
        </div>
      )}

      <Pagination currentPage={page} totalPages={totalPages} basePath="/items" />
    </div>
  );
}
