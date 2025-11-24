player1_card = math.floor(math.random(1, 4))
player2_card = math.floor(math.random(1, 4))

if player1_card == player2_card then
    print("It's a tie!")
elseif player1_card > player2_card then
    print("Player 1 wins!")
else
    print("Player 2 wins!")
end