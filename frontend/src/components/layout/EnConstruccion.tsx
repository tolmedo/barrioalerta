import { Card, CardContent, List, ListItem, ListItemText, Typography } from '@mui/material'

interface Props {
  titulo: string
  pantallas: string[]
}

export function EnConstruccion({ titulo, pantallas }: Props) {
  return (
    <Card component="section" aria-labelledby="titulo-seccion">
      <CardContent>
        <Typography id="titulo-seccion" variant="h5" component="h1" gutterBottom>
          {titulo}
        </Typography>
        <Typography color="text.secondary">En construcción. Pantallas previstas:</Typography>
        <List dense>
          {pantallas.map((pantalla) => (
            <ListItem key={pantalla}>
              <ListItemText primary={pantalla} />
            </ListItem>
          ))}
        </List>
      </CardContent>
    </Card>
  )
}
