import React, { useState, useEffect } from 'react';
import { DailyPipelineStatus, ArticleCategory } from '../types.js';
import {
  Shield,
  Play,
  CheckCircle,
  RefreshCw,
  Plus,
  User,
  Check,
  Eye,
  Sparkles,
} from 'lucide-react';
import { useAdminAuth } from '../context/AdminAuthContext.js';

interface EditorialDashboardProps {
  onViewArticle: (articleId: string) => void;
}

export const EditorialDashboard: React.FC<EditorialDashboardProps> = ({ onViewArticle }) => {
  const [pipeline, setPipeline] = useState<DailyPipelineStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [runningJobId, setRunningJobId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Custom Brief Form
  const [showAddModal, setShowAddModal] = useState(false);
  const [customTopic, setCustomTopic] = useState('');
  const [customCategory, setCustomCategory] = useState<ArticleCategory>('News');
  const [customSources, setCustomSources] = useState('');
  const [isReview, setIsReview] = useState(false);
  const [authorPlayed, setAuthorPlayed] = useState(true);
  const [submittingBrief, setSubmittingBrief] = useState(false);

  const { adminToken, logout, openLoginModal } = useAdminAuth();

  const authHeaders = (withJson = false): Record<string, string> => {
    const headers: Record<string, string> = {};
    if (withJson) headers['Content-Type'] = 'application/json';
    if (adminToken) headers.Authorization = `Bearer ${adminToken}`;
    return headers;
  };

  const fetchPipeline = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/pipeline', {
        headers: authHeaders(false),
      });
      if (res.status === 401) {
        await logout();
        openLoginModal();
        return;
      }
      if (!res.ok) throw new Error('Failed to load pipeline');
      const data = await res.json();
      setPipeline(data);
    } catch (err: any) {
      setErrorMsg(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (adminToken) {
      fetchPipeline();
    }
  }, [adminToken]);

  const handleRunSlot = async (jobId: string) => {
    try {
      setRunningJobId(jobId);
      setErrorMsg(null);
      setSuccessMsg(null);

      const res = await fetch('/api/pipeline/run-slot', {
        method: 'POST',
        headers: authHeaders(true),
        body: JSON.stringify({ jobId, authorPlayedGame: true }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to execute drafting slot');
      }

      setSuccessMsg(`Slot drafted successfully! Created Article: "${data.article?.headline}"`);
      await fetchPipeline();
    } catch (err: any) {
      setErrorMsg(err.message);
      await fetchPipeline();
    } finally {
      setRunningJobId(null);
    }
  };

  const handlePublishSlot = async (jobId: string) => {
    try {
      setRunningJobId(jobId);
      setErrorMsg(null);

      const res = await fetch('/api/pipeline/publish-slot', {
        method: 'POST',
        headers: authHeaders(true),
        body: JSON.stringify({ jobId }),
      });

      if (!res.ok) throw new Error('Failed to publish slot');
      setSuccessMsg('Article officially published to live Check Respawn feed!');
      await fetchPipeline();
    } catch (err: any) {
      setErrorMsg(err.message);
    } finally {
      setRunningJobId(null);
    }
  };

  const handleRetrySlot = async (jobId: string) => {
    try {
      setRunningJobId(jobId);
      setErrorMsg(null);

      const res = await fetch('/api/pipeline/retry', {
        method: 'POST',
        headers: authHeaders(true),
        body: JSON.stringify({ jobId }),
      });

      if (!res.ok) throw new Error('Failed to retry slot');
      await handleRunSlot(jobId);
    } catch (err: any) {
      setErrorMsg(err.message);
      setRunningJobId(null);
    }
  };

  const handleRunDailyOpenAI = async () => {
    try {
      setRunningJobId('daily-openai');
      setErrorMsg(null);
      setSuccessMsg(null);

      const res = await fetch('/api/pipeline/run-daily', {
        method: 'POST',
        headers: authHeaders(true),
        body: JSON.stringify({ count: 1 }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to run daily OpenAI article generator');
      }

      if (data.created && data.created.length > 0) {
        setSuccessMsg(`Generated and published 1,000-2,000 word OpenAI article with header image: "${data.created[0].headline}"`);
      } else {
        setErrorMsg(data.skippedReason || 'No new daily article created.');
      }
      await fetchPipeline();
    } catch (err: any) {
      setErrorMsg(err.message);
    } finally {
      setRunningJobId(null);
    }
  };

  const handleAddBrief = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customTopic.trim()) return;

    try {
      setSubmittingBrief(true);
      setErrorMsg(null);

      const urls = customSources
        .split('\n')
        .map((u) => u.trim())
        .filter((u) => u.startsWith('http'));

      const res = await fetch('/api/pipeline/custom-brief', {
        method: 'POST',
        headers: authHeaders(true),
        body: JSON.stringify({
          topicBrief: customTopic,
          category: customCategory,
          sourceUrls: urls,
          isReview,
          authorPlayedGame: isReview ? authorPlayed : false,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to submit topic brief');
      }

      setSuccessMsg(`New brief assigned to Slot ${data.job?.slot}!`);
      setShowAddModal(false);
      setCustomTopic('');
      setCustomSources('');
      await fetchPipeline();
    } catch (err: any) {
      setErrorMsg(err.message);
    } finally {
      setSubmittingBrief(false);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'published':
        return (
          <span className="px-2.5 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-[#00FF9D]/15 dark:text-[#00FF9D] font-['Chakra_Petch'] font-bold text-[11px] dark:border-[#00FF9D]/40">
            PUBLISHED
          </span>
        );
      case 'needs_review':
        return (
          <span className="px-2.5 py-0.5 rounded bg-amber-50 text-amber-700 border border-amber-200 dark:bg-[#FFA500]/15 dark:text-[#FFA500] font-['Chakra_Petch'] font-bold text-[11px] dark:border-[#FFA500]/40 animate-pulse">
            NEEDS REVIEW
          </span>
        );
      case 'drafting':
        return (
          <span className="px-2.5 py-0.5 rounded bg-sky-50 text-sky-700 border border-sky-200 dark:bg-[#00E5FF]/15 dark:text-[#00E5FF] font-['Chakra_Petch'] font-bold text-[11px] dark:border-[#00E5FF]/40">
            DRAFTING...
          </span>
        );
      case 'scheduled':
        return (
          <span className="px-2.5 py-0.5 rounded bg-violet-50 text-violet-700 border border-violet-200 dark:bg-[#A78BFA]/15 dark:text-[#C4B5FD] font-['Chakra_Petch'] font-bold text-[11px] dark:border-[#A78BFA]/40">
            SCHEDULED
          </span>
        );
      case 'failed':
        return (
          <span className="px-2.5 py-0.5 rounded bg-red-50 text-red-700 border border-red-200 dark:bg-[#FF3B30]/15 dark:text-[#FF5252] font-['Chakra_Petch'] font-bold text-[11px] dark:border-[#FF3B30]/40">
            FAILED
          </span>
        );
      default:
        return (
          <span className="px-2.5 py-0.5 rounded bg-slate-100 text-slate-600 border border-slate-200 dark:bg-[#1A2536] dark:text-[#8697AA] font-['Chakra_Petch'] font-bold text-[11px] dark:border-[#26354D]">
            QUEUED
          </span>
        );
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 lg:px-8 py-8 space-y-8 animate-in fade-in duration-300">
      {/* Top Banner */}
      <div className="p-6 sm:p-8 rounded-2xl bg-gradient-to-r from-white via-slate-50 to-white dark:from-[#0C121E] dark:via-[#0E1726] dark:to-[#0A0D16] border border-slate-200 dark:border-[#1F2C40] space-y-4 shadow-sm dark:shadow-none">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 dark:bg-[#00FF9D]/10 dark:border-[#00FF9D]/30 dark:text-[#00FF9D] text-xs font-['Chakra_Petch'] font-bold uppercase tracking-wider mb-2">
              <Shield className="w-3.5 h-3.5" />
              <span>EDITORIAL AUTOMATION ENGINE</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-['Chakra_Petch'] font-black uppercase text-slate-900 dark:text-white tracking-tight">
              DAILY CHATGPT &amp; DALL-E PUBLISHING PIPELINE
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-[#8A9EB2] mt-1">
              Automated daily 1,000–2,000 word article drafting and header image generation via OpenAI, with 40-author rotation and duplicate protection.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={fetchPipeline}
              className="p-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 hover:text-slate-950 border border-slate-200 dark:bg-[#131C2A] dark:hover:bg-[#1A263A] dark:text-[#93A6BD] dark:hover:text-white dark:border-[#202E42] transition-colors"
              title="Refresh Pipeline"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            </button>
            <button
              onClick={handleRunDailyOpenAI}
              disabled={runningJobId === 'daily-openai'}
              className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white dark:bg-[#00FF9D]/15 dark:hover:bg-[#00FF9D]/25 dark:text-[#00FF9D] border border-emerald-700 dark:border-[#00FF9D]/40 font-['Chakra_Petch'] font-black text-xs uppercase tracking-wider rounded-xl transition-all flex items-center gap-1.5 disabled:opacity-50"
            >
              <Sparkles className="w-4 h-4" />
              <span>{runningJobId === 'daily-openai' ? 'GENERATING...' : 'GENERATE DAILY OPENAI ARTICLE'}</span>
            </button>
            <button
              onClick={() => setShowAddModal(true)}
              className="px-4 py-2.5 bg-gradient-to-r from-sky-600 to-emerald-600 text-white dark:from-[#00E5FF] dark:to-[#00FF9D] dark:text-[#06090F] font-['Chakra_Petch'] font-black text-xs uppercase tracking-wider rounded-xl shadow-sm dark:shadow-[0_0_15px_rgba(0,229,255,0.3)] dark:hover:shadow-[0_0_20px_rgba(0,255,157,0.5)] transition-all flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              <span>ASSIGN CUSTOM TOPIC</span>
            </button>
          </div>
        </div>

        {/* OpenAI Daily Scheduler Status Bar */}
        {pipeline?.scheduler && (
          <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-[#080C14] border border-slate-200 dark:border-[#182334] flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="flex flex-wrap items-center gap-3">
              <span
                className={`px-2.5 py-1 rounded font-['Chakra_Petch'] font-bold uppercase text-[11px] border ${
                  pipeline.scheduler.openAIConfigured
                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-[#00FF9D]/10 dark:text-[#00FF9D] dark:border-[#00FF9D]/30'
                    : 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-[#FFA500]/10 dark:text-[#FFA500] dark:border-[#FFA500]/30'
                }`}
              >
                {pipeline.scheduler.openAIConfigured ? 'OPENAI CONNECTED' : 'OPENAI_API_KEY REQUIRED'}
              </span>
              <span className="text-slate-600 dark:text-[#8E9EB2]">
                Model: <strong className="text-slate-900 dark:text-white">{pipeline.scheduler.model}</strong> (1,000–2,000 words + header image)
              </span>
            </div>
            <div className="text-slate-600 dark:text-[#8E9EB2] font-mono text-[11px]">
              Generated Today: {pipeline.scheduler.generatedTodayCount} / {pipeline.scheduler.dailyTargetCount}
            </div>
          </div>
        )}

        {/* Notifications */}
        {errorMsg && (
          <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 dark:bg-[#FF3B30]/10 dark:border-[#FF3B30]/40 dark:text-[#FF5252] text-xs flex items-center justify-between">
            <span>{errorMsg}</span>
            <button onClick={() => setErrorMsg(null)} className="text-xs underline ml-2">
              Dismiss
            </button>
          </div>
        )}

        {successMsg && (
          <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 dark:bg-[#00FF9D]/10 dark:border-[#00FF9D]/40 dark:text-[#00FF9D] text-xs flex items-center justify-between">
            <span>{successMsg}</span>
            <button onClick={() => setSuccessMsg(null)} className="text-xs underline ml-2">
              Dismiss
            </button>
          </div>
        )}

        {/* Stats Row */}
        {pipeline && (
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 pt-4 border-t border-slate-200 dark:border-[#172234]">
            <div className="p-3 rounded-xl bg-slate-50 dark:bg-[#090D15] border border-slate-200 dark:border-[#162132]">
              <span className="text-[10px] font-['Chakra_Petch'] font-bold text-slate-500 dark:text-[#6D7F94] uppercase block">
                TOTAL SLOTS
              </span>
              <span className="text-2xl font-['Chakra_Petch'] font-black text-slate-900 dark:text-white">
                {pipeline.totalSlots}
              </span>
            </div>
            <div className="p-3 rounded-xl bg-slate-50 dark:bg-[#090D15] border border-slate-200 dark:border-[#162132]">
              <span className="text-[10px] font-['Chakra_Petch'] font-bold text-slate-500 dark:text-[#6D7F94] uppercase block">
                PUBLISHED
              </span>
              <span className="text-2xl font-['Chakra_Petch'] font-black text-emerald-600 dark:text-[#00FF9D]">
                {pipeline.completedSlots}
              </span>
            </div>
            <div className="p-3 rounded-xl bg-slate-50 dark:bg-[#090D15] border border-slate-200 dark:border-[#162132]">
              <span className="text-[10px] font-['Chakra_Petch'] font-bold text-slate-500 dark:text-[#6D7F94] uppercase block">
                IN REVIEW
              </span>
              <span className="text-2xl font-['Chakra_Petch'] font-black text-amber-600 dark:text-[#FFA500]">
                {pipeline.needsReviewSlots}
              </span>
            </div>
            <div className="p-3 rounded-xl bg-slate-50 dark:bg-[#090D15] border border-slate-200 dark:border-[#162132]">
              <span className="text-[10px] font-['Chakra_Petch'] font-bold text-slate-500 dark:text-[#6D7F94] uppercase block">
                SCHEDULED
              </span>
              <span className="text-2xl font-['Chakra_Petch'] font-black text-violet-600 dark:text-[#C4B5FD]">
                {pipeline.scheduledSlots}
              </span>
            </div>
            <div className="p-3 rounded-xl bg-slate-50 dark:bg-[#090D15] border border-slate-200 dark:border-[#162132]">
              <span className="text-[10px] font-['Chakra_Petch'] font-bold text-slate-500 dark:text-[#6D7F94] uppercase block">
                ISSUES / FAILED
              </span>
              <span className="text-2xl font-['Chakra_Petch'] font-black text-red-600 dark:text-[#FF5252]">
                {pipeline.failedSlots}
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Slots Table */}
      <div className="rounded-2xl border border-slate-200 dark:border-[#1A2536] bg-white dark:bg-[#090D16] overflow-hidden shadow-md dark:shadow-xl space-y-0">
        <div className="p-4 border-b border-slate-200 dark:border-[#16202F] flex items-center justify-between">
          <h2 className="text-sm font-['Chakra_Petch'] font-bold text-slate-900 dark:text-white uppercase tracking-wider">
            TODAY&apos;S SCHEDULED EDITORIAL TIMELINE
          </h2>
          <span className="text-xs text-slate-500 dark:text-[#6A7B8E]">Cycle Date: {pipeline?.date || 'Today'}</span>
        </div>

        <div className="divide-y divide-slate-200 dark:divide-[#131B28]">
          {pipeline?.jobs.map((job) => {
            const isProcessing = runningJobId === job.id;
            return (
              <div
                key={job.id}
                className="p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-slate-50 dark:hover:bg-[#0D1421] transition-colors"
              >
                {/* Slot info */}
                <div className="flex items-start gap-4 min-w-0 md:w-3/5">
                  <div className="flex flex-col items-center justify-center w-12 h-12 rounded-xl bg-slate-100 dark:bg-[#111824] border border-slate-200 dark:border-[#1E2B3D] flex-shrink-0 text-center">
                    <span className="text-[10px] font-mono text-slate-500 dark:text-[#5A6C82]">SLOT</span>
                    <span className="text-base font-['Chakra_Petch'] font-black text-slate-900 dark:text-white leading-none">
                      {job.slot}
                    </span>
                  </div>

                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-mono text-sky-600 dark:text-[#00E5FF]">{job.scheduledTime}</span>
                      <span className="text-[10px] px-2 py-0.5 rounded bg-slate-100 text-slate-700 dark:bg-[#16202E] dark:text-[#9FB1C5] font-['Chakra_Petch'] uppercase">
                        {job.category}
                      </span>
                      {getStatusBadge(job.status)}
                      {job.isCustomBrief && (
                        <span className="text-[10px] px-1.5 py-0.2 rounded bg-emerald-50 text-emerald-700 dark:bg-[#00FF9D]/10 dark:text-[#00FF9D] font-mono">
                          Editor Custom
                        </span>
                      )}
                    </div>

                    <h3 className="text-sm font-bold text-slate-900 dark:text-white truncate">{job.topicBrief}</h3>

                    <div className="flex items-center gap-2 text-xs text-slate-600 dark:text-[#708296]">
                      <User className="w-3.5 h-3.5 text-emerald-600 dark:text-[#00FF9D]" />
                      <span>Assigned: {job.assignedAuthorName || 'Editorial Staff'}</span>
                    </div>

                    {job.errors && job.errors.length > 0 && (
                      <div className="p-2 rounded bg-red-50 text-red-700 dark:bg-[#FF3B30]/10 dark:text-[#FF5252] text-[11px]">
                        {job.errors.join('; ')}
                      </div>
                    )}
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-2 flex-shrink-0 md:justify-end">
                  {/* View draft article if ready */}
                  {job.articleId && (
                    <button
                      onClick={() => onViewArticle(job.articleId!)}
                      className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-['Chakra_Petch'] font-bold text-slate-700 hover:text-sky-700 border border-slate-200 dark:bg-[#141C2B] dark:hover:bg-[#1D293E] dark:text-[#A4B6CC] dark:hover:text-[#00E5FF] flex items-center gap-1.5 dark:border-[#1E2C40]"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>VIEW DRAFT</span>
                    </button>
                  )}

                  {/* Run / Draft with Gemini */}
                  {job.status === 'proposed' && (
                    <button
                      disabled={isProcessing}
                      onClick={() => handleRunSlot(job.id)}
                      className="px-4 py-2 bg-gradient-to-r from-sky-600 to-emerald-600 text-white dark:from-[#00E5FF] dark:to-[#00FF9D] dark:text-[#05080E] font-['Chakra_Petch'] font-black text-xs uppercase tracking-wider rounded-xl transition-all flex items-center gap-1.5 disabled:opacity-50"
                    >
                      <Play className="w-3.5 h-3.5 fill-current" />
                      <span>{isProcessing ? 'DRAFTING...' : 'RUN SLOT'}</span>
                    </button>
                  )}

                  {/* Approve & Publish */}
                  {job.status === 'needs_review' && (
                    <button
                      disabled={isProcessing}
                      onClick={() => handlePublishSlot(job.id)}
                      className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white dark:bg-[#00FF9D] dark:hover:bg-[#28FFAB] dark:text-[#060910] font-['Chakra_Petch'] font-black text-xs uppercase tracking-wider rounded-xl transition-all flex items-center gap-1.5 shadow-sm dark:shadow-[0_0_12px_rgba(0,255,157,0.4)] disabled:opacity-50"
                    >
                      <Check className="w-4 h-4" />
                      <span>APPROVE &amp; PUBLISH</span>
                    </button>
                  )}

                  {/* Retry on fail */}
                  {job.status === 'failed' && (
                    <button
                      disabled={isProcessing}
                      onClick={() => handleRetrySlot(job.id)}
                      className="px-3 py-1.5 bg-red-600 hover:bg-red-500 text-white dark:bg-[#FF3B30] dark:hover:bg-[#FF5A50] font-['Chakra_Petch'] font-bold text-xs uppercase rounded-lg transition-all flex items-center gap-1.5"
                    >
                      <RefreshCw className={`w-3.5 h-3.5 ${isProcessing ? 'animate-spin' : ''}`} />
                      <span>RETRY</span>
                    </button>
                  )}

                  {job.status === 'published' && (
                    <span className="text-xs text-emerald-700 dark:text-[#00FF9D] font-['Chakra_Petch'] font-bold flex items-center gap-1">
                      <CheckCircle className="w-4 h-4" />
                      <span>ON LIVE HOMEPAGE</span>
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Audit Logs Stream */}
      <div className="rounded-2xl border border-slate-200 dark:border-[#1A2536] bg-white dark:bg-[#090D16] p-5 space-y-4 shadow-sm dark:shadow-none">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-['Chakra_Petch'] font-bold text-slate-900 dark:text-white uppercase tracking-wider">
            AUTOMATED PIPELINE AUDIT LOGS
          </h2>
          <span className="text-[11px] font-mono text-slate-500 dark:text-[#586A7E]">IMMUTABLE AUDIT STREAM</span>
        </div>

        <div className="max-h-60 overflow-y-auto space-y-2 font-mono text-xs p-3 rounded-xl bg-slate-50 dark:bg-[#060910] border border-slate-200 dark:border-[#141C29]">
          {pipeline?.logs.slice(0, 15).map((log) => {
            const levelColor =
              log.level === 'error'
                ? 'text-red-600 dark:text-[#FF5252]'
                : log.level === 'success'
                ? 'text-emerald-700 dark:text-[#00FF9D]'
                : log.level === 'warn'
                ? 'text-amber-600 dark:text-[#FFA500]'
                : 'text-sky-600 dark:text-[#00E5FF]';

            return (
              <div key={log.id} className="flex items-start gap-2 leading-relaxed">
                <span className="text-slate-400 dark:text-[#4E5F73] flex-shrink-0">
                  {new Date(log.timestamp).toLocaleTimeString()}
                </span>
                <span className={`font-bold uppercase flex-shrink-0 ${levelColor}`}>
                  [{log.level}]
                </span>
                <span className="text-slate-700 dark:text-[#A2B3C7]">{log.message}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Add Custom Brief Modal */}
      {showAddModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 dark:bg-black/80 backdrop-blur-sm animate-in fade-in duration-200"
          onClick={() => setShowAddModal(false)}
        >
          <div
            className="w-full max-w-lg bg-white dark:bg-[#0B0F18] border border-slate-200 dark:border-[#202E42] rounded-2xl shadow-2xl p-6 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-lg font-['Chakra_Petch'] font-black uppercase text-slate-900 dark:text-white">
              ASSIGN CUSTOM TOPIC BRIEF
            </h3>
            <p className="text-xs text-slate-600 dark:text-[#8697AA]">
              Submitting a topic will run our duplicate detector and assign an author matching the category from our 40-contributor masthead.
            </p>

            <form onSubmit={handleAddBrief} className="space-y-4 pt-2">
              <div className="space-y-1">
                <label className="text-xs font-['Chakra_Petch'] font-bold text-slate-700 dark:text-[#A5B7CC] uppercase">
                  Topic Brief / Headline Proposal
                </label>
                <input
                  type="text"
                  required
                  value={customTopic}
                  onChange={(e) => setCustomTopic(e.target.value)}
                  placeholder="e.g. Nintendo Switch 2 Developer Kit Teardown Analysis"
                  className="w-full p-2.5 rounded-xl bg-slate-50 dark:bg-[#070A11] border border-slate-200 dark:border-[#222E42] text-xs text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-[#506175] focus:outline-none focus:border-emerald-600 dark:focus:border-[#00FF9D]"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-['Chakra_Petch'] font-bold text-slate-700 dark:text-[#A5B7CC] uppercase">
                  Category Pillar
                </label>
                <select
                  value={customCategory}
                  onChange={(e) => {
                    const val = e.target.value as ArticleCategory;
                    setCustomCategory(val);
                    if (val === 'Reviews') setIsReview(true);
                  }}
                  className="w-full p-2.5 rounded-xl bg-slate-50 dark:bg-[#070A11] border border-slate-200 dark:border-[#222E42] text-xs text-slate-900 dark:text-white focus:outline-none focus:border-emerald-600 dark:focus:border-[#00FF9D]"
                >
                  <option value="News">News</option>
                  <option value="Reviews">Reviews</option>
                  <option value="Indie Games">Indie Games</option>
                  <option value="Features">Features</option>
                  <option value="Guides">Guides</option>
                  <option value="Industry">Industry</option>
                  <option value="Hardware">Hardware</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-['Chakra_Petch'] font-bold text-slate-700 dark:text-[#A5B7CC] uppercase">
                  Source URLs (One per line)
                </label>
                <textarea
                  rows={2}
                  value={customSources}
                  onChange={(e) => setCustomSources(e.target.value)}
                  placeholder="https://example.com/press-release&#10;https://ir.company.com/filing"
                  className="w-full p-2.5 rounded-xl bg-slate-50 dark:bg-[#070A11] border border-slate-200 dark:border-[#222E42] text-xs text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-[#506175] focus:outline-none focus:border-emerald-600 dark:focus:border-[#00FF9D]"
                />
              </div>

              {customCategory === 'Reviews' && (
                <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 dark:bg-[#00FF9D]/10 dark:border-[#00FF9D]/30 space-y-2 text-xs">
                  <label className="flex items-center gap-2 cursor-pointer text-slate-900 dark:text-white font-bold">
                    <input
                      type="checkbox"
                      checked={authorPlayed}
                      onChange={(e) => setAuthorPlayed(e.target.checked)}
                      className="accent-emerald-600 dark:accent-[#00FF9D]"
                    />
                    <span>Verified: Assigned Reviewer Personally Played Game</span>
                  </label>
                  <p className="text-[11px] text-emerald-700 dark:text-[#86CDB3]">
                    Under Check Respawn guidelines, reviews cannot be drafted unless personal playthrough verification is certified.
                  </p>
                </div>
              )}

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-200 dark:border-[#182335]">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-['Chakra_Petch'] text-slate-700 hover:text-slate-950 dark:bg-[#141D2B] dark:text-[#9EB0C4] dark:hover:text-white transition-colors"
                >
                  CANCEL
                </button>
                <button
                  type="submit"
                  disabled={submittingBrief}
                  className="px-5 py-2.5 bg-gradient-to-r from-sky-600 to-emerald-600 text-white dark:from-[#00E5FF] dark:to-[#00FF9D] dark:text-[#06090F] font-['Chakra_Petch'] font-black text-xs uppercase tracking-wider rounded-xl transition-all disabled:opacity-50"
                >
                  {submittingBrief ? 'ASSIGNING...' : 'CONFIRM & QUEUE SLOT'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
