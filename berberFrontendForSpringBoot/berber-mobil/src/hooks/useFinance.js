import {
  QueryClient,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { AuthContext } from "../../context/AuthContext";
import { useContext } from "react";
import api from "../api";

export const useFinance = (year, month) => {
  const { user } = useContext(AuthContext);
  const barberId = user?.barberId;
  console.log(barberId);
  const queryClient = useQueryClient();

  const fetchFinanceData = async () => {
    const response = await api.get(
      `/expenses/monthly/${barberId}?year=${year}&month=${month}`,
    );

    console.log("Dönen data cevap:", response.data);
    return {
      monthlyExpenses: response?.data || 0,
    };
  };

  // Veri çekme useQuery
  const { data, isLoading, isFetching, refetch } = useQuery({
    queryKey: ["financeData", barberId, year, month],
    queryFn: fetchFinanceData,
    enabled: !!barberId, // queryFn in ihtiyaç duyduğu parametreler ilk kısım bir namespace alanı gibi kendi isimlerdirmemiz
  });

  // Veri değiştirme useMutation
  const addExpense = useMutation({
    mutationFn: (newExpense) =>
      api.post("/expenses", { ...newExpense, barberId }),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["financeData", barberId, year, month],
      });
    },
    onError: () => {
      console.log("Api isteği başarısız");
    },
  });

  return {
    monthlyExpenses: data?.monthlyExpenses || 0,
    isLoading,
    refreshing: isFetching,
    refetch,
    addExpense: addExpense.mutate,
    isAddingExpense: addExpense.isLoading,
  };
};
