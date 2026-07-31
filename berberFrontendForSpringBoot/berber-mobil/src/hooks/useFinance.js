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

  const queryClient = useQueryClient();

  const fetchFinanceData = async () => {
    const requests = [
      api.get(`/expenses/monthly/${barberId}`, {
        params: { year: year, month: month },
      }),
      api.get(`/dashboard/appointments/barber/${barberId}/monthly-revenue`, {
        params: { year: year, month: month },
      }),
    ];

    const [expensesResponse, revenueResponse] = await Promise.all(requests);

    console.log("expensesResponse:", expensesResponse.data);
    console.log("revenueResponse:", revenueResponse.data);
    return {
      monthlyExpenses: expensesResponse?.data || 0,
      monthlyRevenue: revenueResponse?.data || 0,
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
    monthlyRevenue: data?.monthlyRevenue || 0,
    isLoading,
    refreshing: isFetching,
    refetch,
    addExpense: addExpense.mutate,
    isAddingExpense: addExpense.isLoading,
  };
};
