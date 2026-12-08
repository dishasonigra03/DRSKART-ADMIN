import { useState } from "react";
import { useFeatureFlags, useUpdateFeatureFlag, type FeatureFlag } from "@/hooks/useFeatureFlags";
import {
  ToggleRight,
  Loader2,
  RefreshCw,
  CheckCircle2,
  XCircle,
  Sparkles,
  Search,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { format } from "date-fns";

export function AdminFeatureFlags() {
  const { data, isLoading, isError, refetch, isFetching } = useFeatureFlags();
  const { mutate: updateFlag, isPending } = useUpdateFeatureFlag();
  const [updatingKey, setUpdatingKey] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");

  const flagsList: FeatureFlag[] = data?.list || [];

  const filteredFlags = flagsList.filter((flag) => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      flag.key.toLowerCase().includes(q) ||
      (flag.name || "").toLowerCase().includes(q) ||
      (flag.description || "").toLowerCase().includes(q)
    );
  });

  const enabledCount = flagsList.filter((f) => f.is_enabled).length;

  const handleToggle = (flag: FeatureFlag) => {
    setUpdatingKey(flag.key);
    updateFlag(
      { key: flag.key, is_enabled: !flag.is_enabled },
      {
        onSettled: () => setUpdatingKey(null),
      }
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2">
            <ToggleRight className="h-6 w-6 text-violet-400" />
            App Feature Flags
          </h1>
          <p className="text-slate-400 mt-1">
            Control which sections and features are visible in the Dr&apos;s Kart app. Changes take effect immediately for users.
          </p>
        </div>
        <Button
          variant="outline"
          onClick={() => refetch()}
          disabled={isFetching}
          className="border-slate-700 bg-slate-900 text-slate-200 hover:bg-slate-800"
        >
          <RefreshCw className={`h-4 w-4 mr-2 ${isFetching ? "animate-spin" : ""}`} />
          Refresh
        </Button>
      </div>

      {/* Summary & Search */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex items-center justify-between">
          <div>
            <p className="text-xs uppercase tracking-wider text-slate-400 font-semibold">Total Flags</p>
            <p className="text-2xl font-bold text-white mt-1">{flagsList.length}</p>
          </div>
          <div className="p-2.5 rounded-lg bg-violet-600/20 text-violet-400">
            <Sparkles className="h-5 w-5" />
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex items-center justify-between">
          <div>
            <p className="text-xs uppercase tracking-wider text-slate-400 font-semibold">Enabled in App</p>
            <p className="text-2xl font-bold text-emerald-400 mt-1">{enabledCount}</p>
          </div>
          <div className="p-2.5 rounded-lg bg-emerald-500/15 text-emerald-400">
            <CheckCircle2 className="h-5 w-5" />
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex items-center">
          <div className="relative w-full">
            <Search className="h-4 w-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search flags by name or key..."
              className="pl-9 bg-slate-950 border-slate-800 text-white placeholder:text-slate-500"
            />
          </div>
        </div>
      </div>

      {/* Flags List */}
      {isLoading ? (
        <div className="flex items-center justify-center py-16 bg-slate-900 border border-slate-800 rounded-xl">
          <Loader2 className="h-8 w-8 animate-spin text-violet-400" />
        </div>
      ) : isError ? (
        <div className="bg-red-950/30 border border-red-800/50 rounded-xl p-6 text-center">
          <p className="text-red-300 font-medium">Failed to load feature flags.</p>
          <Button
            variant="outline"
            onClick={() => refetch()}
            className="mt-3 border-red-700 text-red-200 hover:bg-red-900/40"
          >
            Try Again
          </Button>
        </div>
      ) : filteredFlags.length === 0 ? (
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-10 text-center text-slate-400">
          No feature flags match your search.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {filteredFlags.map((flag) => {
            const isRowUpdating = isPending && updatingKey === flag.key;
            return (
              <div
                key={flag.key}
                className="bg-slate-900 border border-slate-800 rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:border-slate-700 transition-colors"
              >
                <div className="space-y-1.5 min-w-0">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <h3 className="text-base font-semibold text-white">
                      {flag.name || flag.key}
                    </h3>
                    <span className="px-2 py-0.5 rounded-md text-xs font-mono bg-slate-800 text-slate-300 border border-slate-700">
                      {flag.key}
                    </span>
                    {flag.is_enabled ? (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                        <CheckCircle2 className="h-3 w-3" />
                        Visible in App
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-800 text-slate-400 border border-slate-700">
                        <XCircle className="h-3 w-3" />
                        Hidden
                      </span>
                    )}
                  </div>
                  {flag.description && (
                    <p className="text-sm text-slate-400">{flag.description}</p>
                  )}
                  {flag.updated_at && (
                    <p className="text-xs text-slate-500">
                      Last updated: {format(new Date(flag.updated_at), "PPp")}
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <button
                    type="button"
                    role="switch"
                    aria-checked={flag.is_enabled}
                    disabled={isRowUpdating}
                    onClick={() => handleToggle(flag)}
                    className={`relative inline-flex h-7 w-12 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-violet-500 focus:ring-offset-2 focus:ring-offset-slate-900 ${
                      flag.is_enabled ? "bg-emerald-500" : "bg-slate-700"
                    } ${isRowUpdating ? "opacity-60 cursor-wait" : "cursor-pointer"}`}
                  >
                    <span
                      className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform ${
                        flag.is_enabled ? "translate-x-6" : "translate-x-1"
                      }`}
                    />
                  </button>
                  <span className="text-xs font-semibold w-10 text-slate-300">
                    {isRowUpdating ? "..." : flag.is_enabled ? "ON" : "OFF"}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
