import {
    ArrowRight,
} from "lucide-react";
import React from "react";

interface ListItem {
    icon?: React.ReactNode;
    title: string;
    category?: string;
    description?: string;
    link: string;
}

interface List2Props {
    heading?: string;
    items?: ListItem[];
}

export const List2 = ({
    heading = "Sources",
    items = [],
}: List2Props) => {
    return (
        <section className="py-0">
            <div className="mx-auto px-0">
                {heading && (
                    <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em] whitespace-nowrap mb-4">
                        {heading}
                    </h4>
                )}
                <div className="flex flex-col max-h-[300px] overflow-y-auto scrollbar-thin scrollbar-thumb-white/10 scrollbar-track-transparent border border-white/5 rounded-lg">
                    {items.map((item, index) => {
                        let domain = "";
                        try {
                            if (item.link && item.link !== '#') {
                                domain = new URL(item.link).hostname.replace(/^www\./, '');
                            }
                        } catch (e) {
                            // Fallback if URL parsing fails
                            domain = "Link";
                        }

                        return (
                            <div key={index}>
                                <div className="grid grid-cols-[auto_1fr_auto] items-center gap-3 px-4 py-4 hover:bg-white/5 transition-colors border-b border-white/5 last:border-b-0 group">
                                    <div className="flex items-center justify-center">
                                        {item.icon ? (
                                            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/5 text-slate-400 group-hover:text-amber-500 group-hover:bg-amber-500/10 transition-colors">
                                                {item.icon}
                                            </span>
                                        ) : (
                                            <div className="w-2 h-2 rounded-full bg-slate-700" />
                                        )}
                                    </div>

                                    <div className="flex flex-col gap-1 min-w-0 pr-2">
                                        <h5 className="font-bold text-sm text-slate-200 truncate group-hover:text-white transition-colors">
                                            {item.title}
                                        </h5>

                                        <div className="flex items-center gap-2 text-xs flex-wrap">
                                            {item.category && (
                                                <span className="font-medium text-amber-500/90 uppercase tracking-wider text-[10px]">
                                                    {item.category}
                                                </span>
                                            )}
                                            {item.category && domain && (
                                                <span className="text-slate-600 font-bold transform -translate-y-[1px]">.</span>
                                            )}
                                            {domain && (
                                                <span className="text-slate-500 truncate max-w-[140px] group-hover:text-slate-400 transition-colors">
                                                    {domain}
                                                </span>
                                            )}
                                        </div>

                                        {item.description && (
                                            <p className="text-xs text-slate-400 line-clamp-1 mt-0.5">
                                                {item.description}
                                            </p>
                                        )}
                                    </div>

                                    <a
                                        className="flex items-center gap-2 text-xs font-bold h-8 px-3 rounded-lg bg-white/5 border border-white/5 hover:bg-white/10 hover:border-white/20 transition-all text-slate-400 hover:text-white shrink-0"
                                        href={item.link}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                    >
                                        <span>View</span>
                                        <ArrowRight className="h-3 w-3" />
                                    </a>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
        </section>
    );
};
