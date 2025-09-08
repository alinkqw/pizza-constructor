import React, { useState } from "react";
import { Box, Button, Text, VStack } from "@chakra-ui/react";

export default function CartStepper({ cart, onNext }) {
  const total = cart.reduce((acc, item) => {
    const ingredientsSum = item.selectedIngredients?.reduce((sum, ingName) => {
      const ing = item.ingredients.find(i => i.name === ingName);
      return sum + (ing?.price || 0);
    }, 0) || 0;
    return acc + item.price + ingredientsSum;
  }, 0);

  return (
    <Box border="1px solid gray" p={4} borderRadius="md" mt={6}>
      <Text fontWeight="bold" mb={2}>Ваш заказ:</Text>
      {cart.map((item, i) => (
        <Box key={i} p={2} borderBottom="1px solid gray">
          <Text fontWeight="bold">{item.name} - {item.price} руб.</Text>
          {item.selectedIngredients?.map((ing, j) => (
            <Text key={j} fontSize="sm">+ {ing}</Text>
          ))}
        </Box>
      ))}
      <Text mt={2} fontWeight="bold">Итого: {total} руб.</Text>
      <Button mt={2} colorScheme="blue" onClick={onNext}>Далее</Button>
    </Box>
  );
}
