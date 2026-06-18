import { useState } from "react";
import axios from "axios";
import { IDrama } from "../types";


export function useDrama() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<IDrama | null>(null);

  const analyzeDrama = async (input: { text?: string; file?: File; language?: string }) => {
    setIsLoading(true);
    setError(null);
    try {
      let response;

      if (input.file) {
        const formData = new FormData();
        formData.append("image", input.file);
        if (input.text) formData.append("text", input.text);
        if (input.language) formData.append("language", input.language);

        response = await axios.post("/api/drama/analyze", formData, {
          headers: { "Content-Type": "multipart/form-data" }
        });
      } else {
        response = await axios.post("/api/drama/analyze", {
          text: input.text,
          language: input.language
        });
      }

      const data = response.data as IDrama;
      setResult(data);
      return data;

    } catch (err: any) {
      console.error("API error during analysis:", err);
      const errMsg = err.response?.data?.error || err.message || "Connection error. Check your network.";
      setError(errMsg);

      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  const clearResult = () => {
    setResult(null);
    setError(null);
  };

  return {
    isLoading,
    error,
    result,
    analyzeDrama,
    clearResult,
    setResult
  };
}
