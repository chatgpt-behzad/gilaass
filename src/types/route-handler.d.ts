// src/types/route-handler.d.ts
export type RouteContext<TParams> = {
  params: Promise<TParams>;
};
