// @/hooks/use-taxes.js
import { useState, useEffect } from "react";
import { getTaxes } from "@/services/tax-service";

export function useTaxes(autoLoad = true) {
  const [taxes, setTaxes] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (autoLoad) {
      loadTaxes();
    }
  }, [autoLoad]);

  const loadTaxes = async () => {
    try {
      setIsLoading(true);
      const response = await getTaxes();
      setTaxes(response?.data || []);
    } catch (error) {
      console.error("Error loading taxes:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const activeTaxes = taxes.filter((tax) => tax.status === 5);

  const taxOptions = activeTaxes.map((tax) => ({
    value: tax.id,
    label: tax.name,
  }));

  return { taxes, activeTaxes, taxOptions, isLoading, loadTaxes };
}