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
                    {items.map((item, index) => (
                        <div key={index}>
                            <div className="grid items-center gap-2 px-3 py-3 hover:bg-white/5 transition-colors border-b border-white/5 last:border-b-0">
                                <div className="flex items-center gap-2">
                                    {item.icon && (
                                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-white/5 text-xs">
                                            {item.icon}
                                        </span>
                                    )}
                                    <div className="flex flex-col gap-0.5 min-w-0 flex-1">
                                        <h5 className="font-semibold text-xs text-slate-300 truncate">{item.title}</h5>
                                        {item.category && (
                                            <p className="text-[10px] text-slate-500 truncate">
                                                {item.category}
                                            </p>
                                        )}
                                        {item.description && (
                                            <p className="text-[10px] text-slate-400 line-clamp-1">
                                                {item.description}
                                            </p>
                                        )}
                                    </div>
                                </div>
                                <a
                                    className="ml-auto flex items-center gap-1.5 text-[10px] h-7 px-2 rounded-md hover:bg-white/10 transition-colors text-slate-400 hover:text-white"
                                    href={item.link}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                >
                                    <span>View</span>
                                    <ArrowRight className="h-3 w-3" />
                                </a>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
};
