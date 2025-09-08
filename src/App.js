import React, { useState } from "react";
import { 
  SimpleGrid, Card, CardHeader, CardBody, CardFooter, Button, Image, Heading, Text,
  Modal, ModalOverlay, ModalContent, ModalHeader, ModalCloseButton, ModalBody, ModalFooter,
  Checkbox, CheckboxGroup, VStack, ChakraProvider, Box, Input, useToast
} from "@chakra-ui/react";
import { pizzas } from "./pizzas";

function App() {
  // Состояния
  const [selectedPizza, setSelectedPizza] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [cart, setCart] = useState(() => JSON.parse(localStorage.getItem("cart")) || []);
  const [step, setStep] = useState(0);
  const [clientData, setClientData] = useState({
    name: "",
    phone: "",
    address: "",
    comment: ""
  });
  const toast = useToast();

  // Открыть модальное окно выбора ингредиентов
  const handleAddClick = (pizza) => {
    setSelectedPizza(pizza);
    setIsModalOpen(true);
  };

  // Добавить пиццу с выбранными ингредиентами в корзину
  const handleAddToCart = (selectedIngredients) => {
    const pizzaWithIngredients = { ...selectedPizza, selectedIngredients };
    const newCart = [...cart, pizzaWithIngredients];
    setCart(newCart);
    localStorage.setItem("cart", JSON.stringify(newCart));
    setIsModalOpen(false);
    toast({ title: "Пицца добавлена в корзину", status: "success", duration: 2000 });
  };

  // Рассчет итоговой суммы
  const calculateTotal = () => {
    return cart.reduce((acc, item) => {
      const ingSum = item.selectedIngredients?.reduce((sum, name) => {
        const ing = item.ingredients.find(i => i.name === name);
        return sum + (ing?.price || 0);
      }, 0) || 0;
      return acc + item.price + ingSum;
    }, 0);
  };

  // Автоформатирование телефона
  const handlePhoneChange = (e) => {
    let value = e.target.value.replace(/\D/g, ""); // убираем все кроме цифр
    if (value.startsWith("8")) value = "7" + value.slice(1); // заменяем 8 на 7
    if (value.length > 11) value = value.slice(0, 11);

    // форматируем в +7 (XXX) XXX-XX-XX
    let formatted = "+7 ";
    if (value.length > 1) formatted += "(" + value.slice(1, 4);
    if (value.length >= 5) formatted += ") " + value.slice(4, 7);
    if (value.length >= 8) formatted += "-" + value.slice(7, 9);
    if (value.length >= 10) formatted += "-" + value.slice(9, 11);

    setClientData({ ...clientData, phone: formatted });
  };

  return (
    <ChakraProvider>
      {/* Главный экран */}
      {step === 0 && (
        <>
          <SimpleGrid columns={3} spacing={6} p={6}>
            {pizzas.map((pizza) => (
              <Card key={pizza.id} shadow="md" borderWidth="1px">
                <CardHeader>
                  <Heading size="md">{pizza.name}</Heading>
                </CardHeader>
                <CardBody>
                  <Image src={pizza.image} alt={pizza.name} />
                  <Text mt={2}>Цена: {pizza.price} руб.</Text>
                </CardBody>
                <CardFooter>
                  <Button colorScheme="teal" onClick={() => handleAddClick(pizza)}>
                    Добавить в корзину
                  </Button>
                </CardFooter>
              </Card>
            ))}
          </SimpleGrid>

          {/* Корзина */}
          {cart.length > 0 && (
            <Box border="1px solid gray" p={4} borderRadius="md" mt={6}>
              <Heading size="md">Корзина</Heading>
              {cart.map((item, i) => (
                <Box key={i} p={2} borderBottom="1px solid gray">
                  <Text fontWeight="bold">{item.name} - {item.price} руб.</Text>
                  {item.selectedIngredients?.map((ing, j) => (
                    <Text key={j} fontSize="sm">+ {ing}</Text>
                  ))}
                </Box>
              ))}
              <Text mt={2} fontWeight="bold">Итого: {calculateTotal()} руб.</Text>
              <Button mt={2} colorScheme="blue" onClick={() => setStep(1)}>Оформить заказ</Button>
            </Box>
          )}
        </>
      )}

      {/* Модальное окно для выбора ингредиентов */}
      {selectedPizza && (
        <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)}>
          <ModalOverlay />
          <ModalContent>
            <ModalHeader>{selectedPizza.name} - Доп. ингредиенты</ModalHeader>
            <ModalCloseButton />
            <ModalBody>
              <CheckboxGroup>
                <VStack align="start">
                  {selectedPizza.ingredients.map((ing, i) => (
                    <Checkbox key={i} value={ing.name}>
                      {ing.name} (+{ing.price} руб.)
                    </Checkbox>
                  ))}
                </VStack>
              </CheckboxGroup>
            </ModalBody>
            <ModalFooter>
              <Button colorScheme="green" onClick={() => {
                const checkboxes = document.querySelectorAll('input[type="checkbox"]:checked');
                const selected = Array.from(checkboxes).map(cb => cb.value);
                handleAddToCart(selected);
              }}>
                Добавить в корзину
              </Button>
            </ModalFooter>
          </ModalContent>
        </Modal>
      )}

      {/* Шаг 2: Форма ввода данных клиента */}
      {step === 1 && (
        <Box border="1px solid gray" p={4} borderRadius="md" mt={6}>
          <Heading size="md" mb={4}>Данные для доставки</Heading>
          <VStack spacing={3}>
            <Input 
              placeholder="Имя"
              value={clientData.name}
              onChange={(e) => setClientData({...clientData, name: e.target.value})}
            />
            <Input 
              placeholder="Телефон +7 (XXX) XXX-XX-XX"
              value={clientData.phone}
              onChange={handlePhoneChange}
            />
            <Input 
              placeholder="Адрес доставки"
              value={clientData.address}
              onChange={(e) => setClientData({...clientData, address: e.target.value})}
            />
            <Input 
              placeholder="Комментарий (опционально)"
              value={clientData.comment}
              onChange={(e) => setClientData({...clientData, comment: e.target.value})}
            />
            <Button colorScheme="blue" onClick={() => setStep(2)}>Далее</Button>
          </VStack>
        </Box>
      )}

      {/* Шаг 3: Подтверждение заказа */}
      {step === 2 && (
        <Box border="1px solid gray" p={4} borderRadius="md" mt={6}>
          <Heading size="md" mb={4}>Подтверждение заказа</Heading>
          {cart.map((item, i) => (
            <Box key={i} p={2} borderBottom="1px solid gray">
              <Text fontWeight="bold">{item.name} - {item.price} руб.</Text>
              {item.selectedIngredients?.map((ing, j) => (
                <Text key={j} fontSize="sm">+ {ing}</Text>
              ))}
            </Box>
          ))}
          <Text mt={2} fontWeight="bold">Итого: {calculateTotal()} руб.</Text>
          <Box mt={4}>
            <Text>Имя: {clientData.name}</Text>
            <Text>Телефон: {clientData.phone}</Text>
            <Text>Адрес: {clientData.address}</Text>
            <Text>Комментарий: {clientData.comment}</Text>
          </Box>
          <Button 
            mt={4} 
            colorScheme="green" 
            onClick={() => {
              toast({ title: "Заказ оформлен", status: "success", duration: 3000 });
              setCart([]);
              localStorage.removeItem("cart");
              setStep(0);
            }}
          >
            Подтвердить
          </Button>
        </Box>
      )}
    </ChakraProvider>
  );
}

export default App;
