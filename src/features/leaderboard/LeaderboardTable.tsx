'use client';

import { useEffect, useMemo, useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { LeaderboardMeta, ModelData } from './types';

interface LeaderboardTableProps {
  initialModels: ModelData[];
  initialMeta: LeaderboardMeta;
}

type SortField =
  | 'name'
  | 'creator'
  | 'context'
  | 'intelligence'
  | 'price'
  | 'speed'
  | 'latency'
  | 'response';

type SortOrder = 'asc' | 'desc';

function renderSortIcon(field: SortField, sortField: SortField, sortOrder: SortOrder) {
  if (sortField !== field) {
    return <span className="ml-1 text-slate-300 dark:text-slate-600">↕</span>;
  }

  return <span className="ml-1 text-blue-600 dark:text-blue-400">{sortOrder === 'asc' ? '↑' : '↓'}</span>;
}

function renderNumber(value?: number, digits = 2) {
  if (value === undefined || Number.isNaN(value)) {
    return <span className="text-slate-400 dark:text-slate-500">-</span>;
  }

  return <span className="font-medium text-slate-900 dark:text-slate-100">{value.toFixed(digits)}</span>;
}

export default function LeaderboardTable({
  initialModels,
  initialMeta,
}: LeaderboardTableProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [query, setQuery] = useState('');
  const [sortField, setSortField] = useState<SortField>('intelligence');
  const [sortOrder, setSortOrder] = useState<SortOrder>('desc');

  useEffect(() => {
    const interval = setInterval(() => {
      startTransition(() => {
        router.refresh();
      });
    }, 5 * 60 * 1000);

    return () => clearInterval(interval);
  }, [router, startTransition]);

  const refreshData = () => {
    startTransition(() => {
      router.refresh();
    });
  };

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
      return;
    }

    setSortField(field);
    setSortOrder(field === 'name' || field === 'creator' ? 'asc' : 'desc');
  };

  const filteredAndSortedModels = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    const filteredModels = normalizedQuery
      ? initialModels.filter((model) => {
          const haystack = [
            model.name,
            model.slug,
            model.model_creator?.name,
            model.model_creator?.slug,
          ]
            .filter(Boolean)
            .join(' ')
            .toLowerCase();

          return haystack.includes(normalizedQuery);
        })
      : initialModels;

    return [...filteredModels].sort((a, b) => {
      let aVal: number | string = 0;
      let bVal: number | string = 0;

      switch (sortField) {
        case 'name':
          aVal = a.name.toLowerCase();
          bVal = b.name.toLowerCase();
          break;
        case 'creator':
          aVal = (a.model_creator?.name || '').toLowerCase();
          bVal = (b.model_creator?.name || '').toLowerCase();
          break;
        case 'context':
          aVal = a.context_window || 0;
          bVal = b.context_window || 0;
          break;
        case 'intelligence':
          aVal = a.evaluations?.artificial_analysis_intelligence_index || 0;
          bVal = b.evaluations?.artificial_analysis_intelligence_index || 0;
          break;
        case 'speed':
          aVal = a.median_output_tokens_per_second || 0;
          bVal = b.median_output_tokens_per_second || 0;
          break;
        case 'latency':
          aVal = a.median_time_to_first_token_seconds ?? Number.POSITIVE_INFINITY;
          bVal = b.median_time_to_first_token_seconds ?? Number.POSITIVE_INFINITY;
          break;
        case 'response':
          aVal = a.total_response_time_seconds ?? Number.POSITIVE_INFINITY;
          bVal = b.total_response_time_seconds ?? Number.POSITIVE_INFINITY;
          break;
        case 'price':
          aVal = a.pricing?.price_1m_blended_3_to_1 ?? Number.POSITIVE_INFINITY;
          bVal = b.pricing?.price_1m_blended_3_to_1 ?? Number.POSITIVE_INFINITY;
          break;
      }

      if (aVal < bVal) {
        return sortOrder === 'asc' ? -1 : 1;
      }

      if (aVal > bVal) {
        return sortOrder === 'asc' ? 1 : -1;
      }

      return 0;
    });
  }, [initialModels, query, sortField, sortOrder]);

  const formattedLastUpdated = new Intl.DateTimeFormat('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    second: '2-digit',
  }).format(new Date(initialMeta.refreshed_at));

  return (
    <div
      className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition-colors dark:border-slate-800 dark:bg-slate-900"
      suppressHydrationWarning
    >
      <div className="flex flex-col gap-3 border-b border-slate-200 bg-slate-50 p-4 transition-colors lg:flex-row lg:items-center lg:justify-between dark:border-slate-800 dark:bg-slate-950/70">
        <div className="w-full lg:w-auto">
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Filter by model or creator"
            className="w-full min-w-0 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm text-slate-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 sm:w-80 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-blue-400 dark:focus:ring-blue-950"
          />
        </div>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center lg:justify-end">
          <button
            onClick={refreshData}
            disabled={isPending}
            className="flex items-center justify-center gap-2 rounded-lg bg-blue-50 px-3 py-2 text-sm font-medium text-blue-600 transition-colors hover:bg-blue-100 disabled:opacity-50 dark:bg-blue-950/60 dark:text-blue-300 dark:hover:bg-blue-950"
          >
            {isPending ? 'Refreshing...' : '↻ Refresh Data'}
          </button>
          <div className="text-sm text-slate-500 dark:text-slate-400">
            Last updated:{' '}
            <time dateTime={initialMeta.refreshed_at} suppressHydrationWarning>
              {formattedLastUpdated}
            </time>
          </div>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[1200px] whitespace-nowrap text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50/60 font-semibold text-slate-600 dark:border-slate-800 dark:bg-slate-950/40 dark:text-slate-300">
            <tr>
              <th
                className="cursor-pointer p-4 transition-colors hover:bg-slate-100 dark:hover:bg-slate-800/60"
                onClick={() => handleSort('name')}
              >
                Model {renderSortIcon('name', sortField, sortOrder)}
              </th>
              <th
                className="cursor-pointer p-4 transition-colors hover:bg-slate-100 dark:hover:bg-slate-800/60"
                onClick={() => handleSort('creator')}
              >
                Creator {renderSortIcon('creator', sortField, sortOrder)}
              </th>
              <th
                className="cursor-pointer p-4 transition-colors hover:bg-slate-100 dark:hover:bg-slate-800/60"
                onClick={() => handleSort('context')}
              >
                Context Window {renderSortIcon('context', sortField, sortOrder)}
              </th>
              <th
                className="cursor-pointer p-4 transition-colors hover:bg-slate-100 dark:hover:bg-slate-800/60"
                onClick={() => handleSort('intelligence')}
              >
                Intelligence (Index) {renderSortIcon('intelligence', sortField, sortOrder)}
              </th>
              <th
                className="cursor-pointer p-4 transition-colors hover:bg-slate-100 dark:hover:bg-slate-800/60"
                onClick={() => handleSort('price')}
              >
                Price ($/1M blended) {renderSortIcon('price', sortField, sortOrder)}
              </th>
              <th
                className="cursor-pointer p-4 transition-colors hover:bg-slate-100 dark:hover:bg-slate-800/60"
                onClick={() => handleSort('speed')}
              >
                Speed (Tokens/s) {renderSortIcon('speed', sortField, sortOrder)}
              </th>
              <th
                className="cursor-pointer p-4 transition-colors hover:bg-slate-100 dark:hover:bg-slate-800/60"
                onClick={() => handleSort('latency')}
              >
                Latency (First Chunk s) {renderSortIcon('latency', sortField, sortOrder)}
              </th>
              <th
                className="cursor-pointer p-4 transition-colors hover:bg-slate-100 dark:hover:bg-slate-800/60"
                onClick={() => handleSort('response')}
              >
                End-to-End Response (s) {renderSortIcon('response', sortField, sortOrder)}
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {filteredAndSortedModels.map((model) => (
              <tr key={model.id} className="transition-colors hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                <td className="p-4">
                  <div className="font-medium text-slate-900 dark:text-slate-100">{model.name}</div>
                  <div className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">{model.slug}</div>
                </td>
                <td className="p-4">
                  <span className="font-medium text-slate-900 dark:text-slate-100">{model.model_creator?.name || '-'}</span>
                </td>
                <td className="p-4">
                  {model.context_window ? (
                    <span className="font-medium text-slate-900 dark:text-slate-100">
                      {model.context_window >= 1_000_000
                        ? `${(model.context_window / 1_000_000).toFixed(2).replace(/\.00$/, '')}M`
                        : `${(model.context_window / 1000).toFixed(0)}k`}
                    </span>
                  ) : (
                    <span className="text-slate-400 dark:text-slate-500">-</span>
                  )}
                </td>
                <td className="p-4">
                  {model.evaluations?.artificial_analysis_intelligence_index ? (
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-slate-900 dark:text-slate-100">
                        {model.evaluations.artificial_analysis_intelligence_index.toFixed(1)}
                      </span>
                      <div className="hidden h-1.5 w-24 overflow-hidden rounded-full bg-slate-100 sm:block dark:bg-slate-800">
                        <div
                          className="h-full rounded-full bg-blue-500 dark:bg-blue-400"
                          style={{
                            width: `${Math.min(
                              100,
                              (model.evaluations.artificial_analysis_intelligence_index / 100) *
                                100,
                            )}%`,
                          }}
                        />
                      </div>
                    </div>
                  ) : (
                    <span className="text-slate-400 dark:text-slate-500">-</span>
                  )}
                </td>
                <td className="p-4">
                  {model.pricing?.price_1m_blended_3_to_1 ? (
                    <span className="font-medium text-slate-900 dark:text-slate-100">
                      ${model.pricing.price_1m_blended_3_to_1.toFixed(2)}
                    </span>
                  ) : (
                    <span className="text-slate-400 dark:text-slate-500">-</span>
                  )}
                </td>
                <td className="p-4">
                  {model.median_output_tokens_per_second ? (
                    <span className="font-medium text-slate-900 dark:text-slate-100">
                      {Math.round(model.median_output_tokens_per_second)}{' '}
                      <span className="text-xs font-normal text-slate-500 dark:text-slate-400">t/s</span>
                    </span>
                  ) : (
                    <span className="text-slate-400 dark:text-slate-500">-</span>
                  )}
                </td>
                <td className="p-4">{renderNumber(model.median_time_to_first_token_seconds)}</td>
                <td className="p-4">{renderNumber(model.total_response_time_seconds)}</td>
              </tr>
            ))}
            {filteredAndSortedModels.length === 0 ? (
              <tr>
                <td colSpan={8} className="p-8 text-center text-slate-500 dark:text-slate-400">
                  No models found.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </div>
  );
}
