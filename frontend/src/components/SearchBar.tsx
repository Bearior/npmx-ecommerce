"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import TextField from "@mui/material/TextField";
import InputAdornment from "@mui/material/InputAdornment";
import Paper from "@mui/material/Paper";
import List from "@mui/material/List";
import ListItemButton from "@mui/material/ListItemButton";
import ListItemText from "@mui/material/ListItemText";
import Typography from "@mui/material/Typography";
import SearchIcon from "@mui/icons-material/Search";
import { searchApi } from "@/libs/api";
import { useI18n } from "@/libs/i18n";

export default function SearchBar() {
  const router = useRouter();
  const { t } = useI18n();
  const [query, setQuery] = useState("");
  const [suggestions, setSuggestions] = useState<{ name: string; slug: string; brand: string }[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const debounceRef = useRef<NodeJS.Timeout>();

  useEffect(() => {
    if (query.length < 2) {
      setSuggestions([]);
      return;
    }

    clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(async () => {
      try {
        const data = await searchApi.suggestions(query);
        setSuggestions(data.suggestions);
        setShowSuggestions(true);
      } catch {
        setSuggestions([]);
      }
    }, 300);

    return () => clearTimeout(debounceRef.current);
  }, [query]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      router.push(`/shop?q=${encodeURIComponent(query.trim())}`);
      setShowSuggestions(false);
    }
  };

  const handleSuggestionClick = (slug: string) => {
    router.push(`/product/${slug}`);
    setShowSuggestions(false);
    setQuery("");
  };

  return (
    <div ref={containerRef} className="relative">
      <form onSubmit={handleSearch}>
        <TextField
          size="small"
          fullWidth
          placeholder={t("nav.searchProducts")}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => suggestions.length > 0 && setShowSuggestions(true)}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon fontSize="small" color="action" />
              </InputAdornment>
            ),
            sx: { borderRadius: 2, bgcolor: "#f1f5f9", fontSize: "0.875rem" },
          }}
        />
      </form>

      {showSuggestions && suggestions.length > 0 && (
        <Paper
          className="absolute top-full left-0 w-full mt-1 z-50"
          elevation={4}
          sx={{ maxHeight: 300, overflow: "auto" }}
        >
          <List dense>
            {suggestions.map((item) => (
              <ListItemButton key={item.slug} onClick={() => handleSuggestionClick(item.slug)}>
                <ListItemText
                  primary={item.name}
                  secondary={
                    <Typography variant="caption" color="text.secondary">
                      {item.brand}
                    </Typography>
                  }
                />
              </ListItemButton>
            ))}
          </List>
        </Paper>
      )}
    </div>
  );
}
